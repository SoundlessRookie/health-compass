import { View, Text, Button } from "react-native";
import { Link } from "expo-router";

export default function OnboardingFirstScreen() {
    return (
        <View className="justify-center flex-1 p-4">
            <Text className="text-5xl text-dark-200 font-bold">Onboarding First Screen</Text>
            <Link asChild push href="/onboarding/final">
                <Button title="Go to screen 2" />
            </Link>
        </View>
    );
}