import { View, Text, Button } from "react-native";
import {useContext} from "react";
import {AuthContext} from "@/src/utils/authContext";

export default function LoginScreen() {
    const authContext = useContext(AuthContext);

    return (
        <View className="flex-1 justify-center p-4">
            <Text className="text-5xl text-dark-200 font-bold">Login Screen</Text>
            <Button title="Login" onPress={authContext.logIn} />
        </View>
    )
}