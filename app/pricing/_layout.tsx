import { Stack } from "expo-router";

export default function PricingLayout() {
  return (
    <Stack>
      <Stack.Screen name="prices" options={{ title: "Pricing", headerShown: false }} />
    </Stack>
  );
}