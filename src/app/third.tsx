import {Text, View} from "react-native";
import { ExampleAppText } from "@/src/components/ExampleAppText";

export default function ThirdScreen() {
    return (
        <View className="flex-1 justify-center items-center">
            <Text className="text-5xl text-dark-200 font-bold">Third Screen</Text>
        </View>
    );
}