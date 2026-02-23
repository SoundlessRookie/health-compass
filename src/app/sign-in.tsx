import { View, Text, Button } from "react-native";
import {Link} from "expo-router";
import {useAuthStore} from "@/src/utils/authStore";

export default function SignInScreen() {
    const { logIn, logInAsVip } = useAuthStore();

    return (
        <View className="flex-1 justify-center p-4">
            <Text className="text-5xl text-dark-200 font-bold">Login Screen</Text>
            <Button onPress={logIn} title="Sign In" />
            <Button onPress={logInAsVip} title="Sign in as VIP" />
            <Link asChild push href="/modal">
                <Button title="Open modal (disabled)" />
            </Link>
        </View>
    )
}