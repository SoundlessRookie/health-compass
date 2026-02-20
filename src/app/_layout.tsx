import { Stack } from "expo-router";
import "../../globals.css";
import React from "react";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
    return (
        <>
            <StatusBar style="auto" />
            <Stack />
        </>
    )
}