// app/invoice/_layout.tsx
import { Stack } from "expo-router";

export default function InvoiceLayout() {
  return (
    <Stack>
      {/* Invoice preview page */}
      <Stack.Screen 
        name="[id]" 
        options={{ 
          title: "Invoice Preview",
          headerShown: false 

        }} 
      />

      {/* Edit invoice page */}
      <Stack.Screen 
        name="edit_invoice/[id]" 
        options={{ 
          title: "invoice",
          headerShown: false 
        }} 
      />
    </Stack>
  );
}
