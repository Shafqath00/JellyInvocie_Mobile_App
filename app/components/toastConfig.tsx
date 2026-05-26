// components/toastConfig.tsx
import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export const toastConfig = {
  success: ({ text1, text2 }: any) => (
    <View
      style={{
        backgroundColor: "#E8F5E9",
        borderLeftWidth: 6,
        borderLeftColor: "#4CAF50",
        padding: 14,
        borderRadius: 12,
        marginHorizontal: 12,
        marginTop: 20,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />
      <View style={{ marginLeft: 10, flex: 1 }}>
        <Text style={{ fontWeight: "700", fontSize: 16, color: "#2E7D32" }}>
          {text1}
        </Text>
        {text2 ? (
          <Text style={{ fontSize: 14, color: "#4CAF50" }}>{text2}</Text>
        ) : null}
      </View>
    </View>
  ),

  error: ({ text1, text2 }: any) => (
    <View
      style={{
        backgroundColor: "#FFEBEE",
        borderLeftWidth: 6,
        borderLeftColor: "#F44336",
        padding: 14,
        borderRadius: 12,
        marginHorizontal: 12,
        marginTop: 20,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <Ionicons name="alert-circle" size={22} color="#F44336" />
      <View style={{ marginLeft: 10, flex: 1 }}>
        <Text style={{ fontWeight: "700", fontSize: 16, color: "#C62828" }}>
          {text1}
        </Text>
        {text2 ? (
          <Text style={{ fontSize: 14, color: "#E53935" }}>{text2}</Text>
        ) : null}
      </View>
    </View>
  ),
};
