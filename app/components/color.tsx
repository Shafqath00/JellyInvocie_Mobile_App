import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// 🎨 5 beautiful color palettes
const colorPalettes = {
  modernBlue: ["#1E3A8A", "#2563EB", "#3B82F6", "#60A5FA", "#93C5FD"],
  elegantGreen: ["#065F46", "#047857", "#10B981", "#34D399", "#6EE7B7"],
  royalPurple: ["#4C1D95", "#6D28D9", "#8B5CF6", "#A78BFA", "#C4B5FD"],
  warmOrange: ["#9A3412", "#C2410C", "#EA580C", "#FB923C", "#FDBA74"],
  slateGray: ["#0F172A", "#1E293B", "#334155", "#475569", "#64748B"],
};

export default function ColorSelector({ onColorSelect }: { onColorSelect: (color: string) => void }) {
  const [selectedPalette, setSelectedPalette] = useState<keyof typeof colorPalettes>("modernBlue");
  const [selectedColor, setSelectedColor] = useState<string>(colorPalettes.modernBlue[1]);

  const paletteNames = Object.keys(colorPalettes) as (keyof typeof colorPalettes)[];

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    onColorSelect(color);
  };

  return (
    <View className="w-full">
      {/* 🔹 Palette Selector */}
      <View className="mb-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 20 }}
        >
          {paletteNames.map((paletteKey) => {
            const isActive = selectedPalette === paletteKey;
            return (
              <TouchableOpacity
                key={paletteKey}
                activeOpacity={0.7}
                onPress={() => setSelectedPalette(paletteKey)}
                className={`px-4 py-2 mr-2 rounded-md text-center border ${isActive
                    ? "bg-gray-900 border-gray-900"
                    : "bg-white border-gray-200"
                  }`}
              >
                <Text
                  className={`text-xs font-bold uppercase  tracking-wide ${isActive ? "text-white" : "text-gray-600"
                    }`}
                >
                  {paletteKey.replace(/([A-Z])/g, " $1")}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 🔸 Color Selector */}
      <View className="flex-row items-center flex-wrap gap-3">
        {colorPalettes[selectedPalette].map((color, index) => {
          const isSelected = selectedColor === color;
          return (
            <TouchableOpacity
              key={index}
              onPress={() => handleColorSelect(color)}
              activeOpacity={0.8}
            >
              <View
                className={`w-12 h-12 rounded-full items-center justify-center shadow-sm ${isSelected ? "border-2 border-gray-300 scale-110" : "border border-transparent"
                  }`}
                style={{ backgroundColor: color, elevation: isSelected ? 4 : 1 }}
              >
                {isSelected && (
                  <Ionicons name="checkmark" size={24} color="white" style={{ textShadowColor: 'rgba(0,0,0,0.3)', textShadowRadius: 2 }} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
