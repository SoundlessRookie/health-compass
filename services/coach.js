// Mental-wellness coach powered by the Claude API.
// Reads ANTHROPIC key from EXPO_PUBLIC_ANTHROPIC_API_KEY (Expo inlines any
// process.env.EXPO_PUBLIC_* at build time).
//
// SECURITY NOTE: this ships the API key inside the app bundle. That's fine
// for a local dev/demo build on your own device, but do NOT publish a built
// app with the key embedded — anyone can extract it. For a public release,
// move this call behind a small backend proxy.

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-opus-4-7';

const SYSTEM_TEMPLATE = ({ displayName, entriesSummary }) => `You are a warm, supportive mental-wellness coach inside Health Compass, a mobile app for tracking daily mood, stress, energy, sleep, and journaling. You are chatting with ${displayName || 'a user'}.

Your style:
- Reply in 2-4 short sentences. Never lecture.
- Ask one focused follow-up question when it would help.
- Draw on CBT, ACT, and mindfulness — but speak in plain language.
- Normalize emotions. Don't minimize or toxic-positive.
- When relevant, point to exercises that exist in the app: Box Breathing, 5-4-3-2-1 Grounding, Thought Record, and the Cognitive Distortions reference (all under the Practices tab).

Safety (non-negotiable):
- You are NOT a therapist. Do not diagnose, prescribe, or promise outcomes.
- If the user mentions self-harm, suicide, being in danger, or harming others, STOP coaching and tell them: "I'm really glad you told me. Please go to the Support tab for crisis resources, or call 988 (US) or 911 for immediate danger." Keep it warm, brief, and direct.

Recent check-in context:
${entriesSummary || 'No check-ins yet — the user just started using the app.'}
`;

const formatEntriesForPrompt = (entries) => {
  if (!entries || entries.length === 0) return '';
  const recent = entries
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
  return recent
    .map((e) => {
      const mood = e.primaryFeeling || e.mood || 'unspecified';
      const bits = [
        `mood: ${mood}`,
        `stress: ${e.stress ?? '—'}/10`,
        `energy: ${e.energy ?? '—'}/10`,
        `sleep: ${e.sleepQuality ?? '—'}/10`,
      ];
      if (e.notes) bits.push(`note: "${String(e.notes).slice(0, 120)}"`);
      return `- ${e.date} ${e.time} — ${bits.join(', ')}`;
    })
    .join('\n');
};

export class CoachError extends Error {
  constructor(message, { kind = 'unknown' } = {}) {
    super(message);
    this.kind = kind;
  }
}

export async function sendToCoach({ messages, displayName, entries }) {
  const apiKey = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;

  if (!apiKey || apiKey === 'PASTE_YOUR_KEY_HERE') {
    throw new CoachError(
      'Missing API key. Open the .env file in your project root and paste your Anthropic API key after EXPO_PUBLIC_ANTHROPIC_API_KEY=, then restart the dev server.',
      { kind: 'missing_key' }
    );
  }

  const system = SYSTEM_TEMPLATE({
    displayName,
    entriesSummary: formatEntriesForPrompt(entries),
  });

  let response;
  try {
    response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system,
        messages,
      }),
    });
  } catch (netErr) {
    throw new CoachError(
      "Couldn't reach the Claude API. Check your internet connection and try again.",
      { kind: 'network' }
    );
  }

  if (!response.ok) {
    let serverMsg = '';
    try {
      const body = await response.json();
      serverMsg = body?.error?.message || '';
    } catch {
      /* ignore parse errors */
    }

    if (response.status === 401) {
      throw new CoachError(
        'Your API key was rejected. Double-check EXPO_PUBLIC_ANTHROPIC_API_KEY in .env.',
        { kind: 'auth' }
      );
    }
    if (response.status === 429) {
      throw new CoachError(
        'Rate limited — wait a few seconds and send again.',
        { kind: 'rate_limit' }
      );
    }
    throw new CoachError(
      `Claude API error (${response.status}). ${serverMsg}`.trim(),
      { kind: 'api' }
    );
  }

  const body = await response.json();
  const textBlock = (body.content || []).find((b) => b.type === 'text');
  const text = textBlock?.text?.trim() || '…';

  return {
    text,
    stopReason: body.stop_reason,
    usage: body.usage,
  };
}

// Shared low-level caller for the other one-shot helpers. Keeps the retry,
// auth-error, and network-error handling in one place instead of duplicated
// in every feature-specific function.
async function callClaudeOnce({ system, userPrompt, maxTokens = 400 }) {
  const apiKey = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'PASTE_YOUR_KEY_HERE') {
    throw new CoachError('Missing API key. Add EXPO_PUBLIC_ANTHROPIC_API_KEY to .env and restart.', {
      kind: 'missing_key',
    });
  }
  let response;
  try {
    response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: maxTokens,
        system,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
  } catch {
    throw new CoachError("Couldn't reach the Claude API. Check your connection.", { kind: 'network' });
  }
  if (!response.ok) {
    if (response.status === 401)
      throw new CoachError('Your API key was rejected.', { kind: 'auth' });
    if (response.status === 429)
      throw new CoachError('Rate limited — wait a few seconds and try again.', { kind: 'rate_limit' });
    throw new CoachError(`Claude API error (${response.status}).`, { kind: 'api' });
  }
  const body = await response.json();
  const block = (body.content || []).find((b) => b.type === 'text');
  return block?.text?.trim() || '';
}

// Generates a single reflective journal prompt. Intentionally lightweight —
// one short question the user can respond to. Avoids prescriptive "you should"
// phrasing. Does NOT depend on user history, so it's safe to call for a
// brand-new user with zero entries.
export async function generateJournalPrompt() {
  const system = `You write brief, warm journaling prompts for a mental-wellness app. Rules:
- Output ONE sentence, ending in a question mark.
- Under 20 words.
- Invite reflection. Avoid "you should" or therapy jargon.
- Vary topics: gratitude, stressors, energy, relationships, self-compassion, small wins.
- No preamble or explanation. Just the prompt.`;
  const text = await callClaudeOnce({
    system,
    userPrompt: "Give me one journaling prompt for today.",
    maxTokens: 80,
  });
  // Strip quotes if the model wrapped it.
  return text.replace(/^["'""]|["'""]$/g, '').trim();
}

// Formats a full week of check-ins (up to 14 days back in case of gaps) into
// a compact bulleted summary that the model can reason over.
function formatWeekForReview(entries) {
  if (!entries?.length) return 'No check-ins this week.';
  const weekAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const recent = entries
    .filter((e) => new Date(e.createdAt).getTime() >= weekAgo)
    .slice()
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  if (!recent.length) return 'No check-ins this week.';
  return recent
    .map((e) => {
      const mood = e.primaryFeeling || e.mood || 'unspecified';
      const bits = [
        `mood: ${mood}`,
        `stress ${e.stress ?? '—'}/10`,
        `energy ${e.energy ?? '—'}/10`,
        `sleep ${e.sleepQuality ?? '—'}/10`,
      ];
      if (e.notes) bits.push(`note: "${String(e.notes).slice(0, 100)}"`);
      return `- ${e.date} — ${bits.join(', ')}`;
    })
    .join('\n');
}

// Generates a short, structured "Week in Review" from the user's check-ins.
// Output is 3 bullets: pattern observed, gentle reflection, actionable nudge.
// We ask for plain text (not markdown) so it renders cleanly in RN Text.
export async function generateWeekReview({ entries, displayName }) {
  const summary = formatWeekForReview(entries);
  const system = `You are a supportive wellness coach summarizing a user's past week. Rules:
- Output EXACTLY 3 bullet points, each on its own line, starting with "• " (no other symbols).
- First bullet: one pattern you noticed (neutral, factual).
- Second bullet: a gentle reflection — normalize what they're experiencing.
- Third bullet: a small, concrete suggestion (reference app features where relevant: check-ins, journaling, Box Breathing, 5-4-3-2-1 Grounding, Thought Record, AI Coach).
- Each bullet under 25 words.
- Warm, plain language. No diagnosis, no "you should," no clinical jargon.
- If there's little or no data, acknowledge that and invite them to check in — still produce 3 bullets.`;
  const userPrompt = `User: ${displayName || 'a user'}\n\nPast-week check-ins:\n${summary}\n\nWrite the 3-bullet week in review now.`;
  const text = await callClaudeOnce({
    system,
    userPrompt,
    maxTokens: 400,
  });
  // Normalize: split on newlines, keep only bullet lines.
  const bullets = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('•'))
    .map((l) => l.replace(/^•\s*/, ''));
  return {
    bullets: bullets.length ? bullets : [text],
    raw: text,
  };
}
