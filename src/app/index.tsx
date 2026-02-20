import { Text, View, Button } from "react-native";
import { Link } from "expo-router";


export default function IndexScreen() {
    return (
        <View className="flex-1 justify-center items-center">
            <Text className="text-5xl text-dark-200 font-bold">Index Screen</Text>
            <Link href="/second" push asChild>
                <Button title="Push to /second" />
            </Link>
            <Link href="/third" push asChild>
                <Button title="Push to /third" />
            </Link>
        </View>
    );
}