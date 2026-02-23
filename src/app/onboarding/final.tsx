import { View, Text, Button } from "react-native";
import { Link } from "expo-router";
import {useAuthStore} from "@/src/utils/authStore";

export default function OnboardingFinalScreen() {
    const { completeOnboarding } = useAuthStore();

    return (
        <View className="justify-center flex-1 p-4">
            <Text className="text-5xl text-dark-200 font-bold">Onboarding Final Screen</Text>
            <Button title="Complete onboarding" onPress={completeOnboarding} />
        </View>
    );
}