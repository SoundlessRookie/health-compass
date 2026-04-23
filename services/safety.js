// Client-side crisis-keyword scanner for the AI coach.
//
// This is a SAFETY NET, not a clinical classifier. The Claude system prompt
// already instructs the model to redirect to 988/Support, but we also want
// an immediate, deterministic UI signal (banner + Support-tab link) that
// doesn't depend on the model's reply. False positives are preferable to
// false negatives here — showing resources to someone who didn't need them
// is fine; missing someone who does need them is not.

// Phrases chosen to avoid matching common venting language like "I'm dying
// of laughter" or "this is killing me". We match on intent phrasing.
const CRISIS_PATTERNS = [
  /\bsuicid(e|al|ally)\b/i,
  /\bkill(ing)?\s+my\s?self\b/i,
  /\bend(ing)?\s+(my\s+)?life\b/i,
  /\btake\s+my\s+(own\s+)?life\b/i,
  /\bdon'?t\s+want\s+to\s+(live|be\s+alive|be\s+here|exist)\b/i,
  /\bwant\s+to\s+(die|be\s+dead)\b/i,
  /\b(hurt|harm(ing)?|cut(ting)?)\s+my\s?self\b/i,
  /\bself[-\s]?harm(ing)?\b/i,
  /\bno\s+reason\s+to\s+(live|be\s+here)\b/i,
  /\b(better\s+off|world\s+would\s+be\s+better)\s+(without\s+me|dead)\b/i,
  /\b(i'?m|im)\s+going\s+to\s+kill\s+/i, // threat to self or others
  /\bhurt\s+(someone|somebody|others)\b/i,
];

export function isCrisisMessage(text) {
  if (!text || typeof text !== 'string') return false;
  return CRISIS_PATTERNS.some((re) => re.test(text));
}

export const CRISIS_BANNER_TEXT =
  "It sounds like you might be in a really dark place. You don't have to go through this alone — please reach out to a crisis line right now.";
