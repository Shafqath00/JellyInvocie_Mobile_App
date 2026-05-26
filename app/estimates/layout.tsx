// app/invoice/_layout.tsx
import { Stack } from "expo-router";

export default function EstimateLayout() {
  return (
    <Stack>
      {/* Invoice preview page */}
      <Stack.Screen 
        name="[id]" 
        options={{ 
          title: "Estimate Preview",
          headerShown: false 

        }} 
      />

      {/* Edit invoice page */}
      <Stack.Screen 
        name="edit_estimate/[id]" 
        options={{ 
          title: "Estimate",
          headerShown: false 
        }} 
      />
    </Stack>
  );
}
