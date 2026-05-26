// app/signup/_layout.tsx
import { Stack } from "expo-router";

export default function SignupLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="mail_signUp" />
    </Stack>
  );
}
