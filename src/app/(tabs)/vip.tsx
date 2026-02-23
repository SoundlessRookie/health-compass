import {Button, View, Text} from "react-native";
import {Link} from "expo-router";

export default function VipScreen() {
    return (
        <View className="justify-center flex-1 p-4">
            <Text className="text-5xl text-dark-200 font-bold">VIP Screen</Text>
            <Link asChild push href="/modal">
                <Button title="Open modal" />
            </Link>
        </View>
    )
}