import { Alert, View, Modal, Text, Button } from "react-native";
import { Link, useRouter } from "expo-router";
import {useContext, useState} from "react";
import {AuthContext} from "@/src/utils/authContext";

export default function IndexScreen() {
    const router = useRouter();
    const authState = useContext(AuthContext);
    const canGoBack = router.canGoBack();
    const [modalVisible, setModalVisible] = useState(false);

    // https://reactnative.dev/docs/alert
    const handleOpenAlert = () => {
        Alert.alert("Warning!", "Are you sure you want to proceed?", [
            {
                text: "Cancel",
                style: "cancel",
            },
            {
                text: "Confirm",
                style: "destructive",
                onPress: () => {
                    console.log("Proceed!")
                },
            },
        ]);
    };

    return (
        <View className="justify-center flex-1 p-4">
            <Text className="text-5xl text-dark-200 font-bold">Index Screen</Text>
            <Link href="/home-nested" push asChild>
                <Button title="Push to /home-nested" />
            </Link>
            {canGoBack ? (
                <Button
                    title="Back"
                    onPress={() => {
                        router.back();
                    }}
                />
            ) : null}
            <Button
                title="Open Alert"
                onPress={() => setModalVisible(true)}
            />
            <Button
                title="Log out" onPress={authState.logOut}
            />
        </View>
    )
}