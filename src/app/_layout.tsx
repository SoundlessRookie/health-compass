import { Stack } from "expo-router";
import "../../globals.css";
import React from "react";
import { StatusBar } from "expo-status-bar";
import {AuthProvider} from "@/src/utils/authContext";
import {useAuthStore} from "@/src/utils/authStore";


export default function RootLayout() {
    const { isLoggedIn, shouldCreateAccount, hasCompletedOnboarding } = useAuthStore();

    return (
        <AuthProvider>
            <StatusBar style="auto" />
            <Stack>
                <Stack.Protected guard={isLoggedIn}>
                    <Stack.Screen
                        name="(tabs)"
                        options={{
                            headerShown: false,
                            animation: "none",
                        }}/>
                    <Stack.Screen name="modal" options={{ presentation: "modal" }}/>
                </Stack.Protected>
                <Stack.Protected guard={!isLoggedIn && hasCompletedOnboarding}>
                    <Stack.Screen
                        name="sign-in"
                        options={{
                            headerShown: false,
                            animation: "none",
                        }}/>
                    <Stack.Protected guard={shouldCreateAccount}>
                        <Stack.Screen
                            name="create-account"
                            options={{
                                headerShown: false,
                                animation: "none"
                            }}/>
                    </Stack.Protected>
                </Stack.Protected>
                <Stack.Protected guard={!hasCompletedOnboarding}>
                    <Stack.Screen name="onboarding" options={{ headerShown: false}} />
                </Stack.Protected>
            </Stack>
        </AuthProvider>
    );
}