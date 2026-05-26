// app/_layout.tsx
import { Stack, useRouter } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import "../global.css";
import useAuth from "../hooks/useAuth";
import { View, ActivityIndicator, Text } from "react-native";
import { useEffect } from "react";
import Toast from "react-native-toast-message";
import { toastConfig } from "./components/toastConfig";
import { RootSiblingParent } from "react-native-root-siblings";

export default function RootLayout() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        if (user.emailVerified) {
          router.replace("/(tabs)/home");
        } else {
          router.replace("/(signup)/verify_email");
        }
      } else {
        router.replace("/(signup)");
      }
    }
  }, [user, loading]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <RootSiblingParent>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(signup)" />
        </Stack>
        <Toast config={toastConfig} position="top" topOffset={40} visibilityTime={2500} />
      </RootSiblingParent>
    </SafeAreaProvider>
  );
}
