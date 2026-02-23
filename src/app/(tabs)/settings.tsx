import { View, Text, Button } from "react-native";
import {useAuthStore} from "@/src/utils/authStore";

export default function SettingsScreen() {
    const { logOut } = useAuthStore();

    return (
        <View className="justify-center flex-1 p-4">
            <Text className="text-5xl text-dark-200 font-bold">Settings Screen</Text>
            <Button title="Sign out" onPress={logOut} />
        </View>
    )
}