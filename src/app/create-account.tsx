import { View, Text, Button } from "react-native";
import {useContext} from "react";
import {AuthContext} from "@/src/utils/authContext";
import { Redirect } from "expo-router";

export default function CreateAccountScreen() {
    return (
        <View className="flex-1 justify-center p-4">
            <Text className="text-5xl text-dark-200 font-bold">Create Account Screen</Text>
        </View>
    )
}