import { Stack, Redirect } from "expo-router";
import {useContext} from "react";
import {AuthContext} from "@/src/utils/authContext";

export const unstable_settings = {
    initialRouteName: "(tabs)", // anchor
};

export default function ProtectedLayout() {
    const authState = useContext(AuthContext)

    if(!authState.isReady) {
        return null;
    }

    if (!authState.isLoggedIn) {
        return <Redirect href="/login" />
    }

    return (
        <Stack>
            <Stack.Screen
                name="(tabs)"
                options={{
                    headerShown: false,
                }}
            />
        </Stack>
    )
}