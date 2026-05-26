import React, { useState, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import Feather from "@expo/vector-icons/Feather";

interface LogoUploadCardProps {
  initialLogo?: string;
  onChange?: (data: { uri: string; base64: string } | null) => void;
}

export default function LogoUploadCard({ initialLogo, onChange }: LogoUploadCardProps) {
  const [logo, setLogo] = useState<string | null>(null);

  useEffect(() => {
    if (initialLogo) {
      setLogo(initialLogo);
    }
  }, [initialLogo]);

  const pickLogo = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        alert("Permission needed to access gallery!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], // ✅ Fixed: Use array format instead of deprecated MediaTypeOptions
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;

        // ✅ Use 'base64' string directly instead of EncodingType enum
        const base64String = await FileSystem.readAsStringAsync(imageUri, {
          encoding: 'base64', // ✅ Use string literal instead of enum
        });

        // Detect the image format from URI
        const isPng = imageUri.toLowerCase().includes('.png') || 
                      imageUri.toLowerCase().includes('png');
        const mimeType = isPng ? 'image/png' : 'image/jpeg';
        
        const formatted = `data:${mimeType};base64,${base64String}`;

        setLogo(formatted);
        onChange?.({ uri: formatted, base64: base64String });
      }
    } catch (error) {
      console.error("Error picking image:", error);
      alert("Error selecting image. Please try again.");
    }
  };

  const removeLogo = () => {
    setLogo(null);
    onChange?.(null);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={pickLogo} style={styles.uploadArea}>
        {logo ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: logo }} style={styles.logoImage} resizeMode="contain" />
            <TouchableOpacity style={styles.removeButton} onPress={removeLogo}>
              <Feather name="x" size={16} color="white" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.placeholderContainer}>
            <Feather name="upload" size={30} color="#666" />
            <Text style={styles.placeholderText}>Tap to upload logo</Text>
            <Text style={styles.subText}>Recommended: Square image, PNG/JPG</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  uploadArea: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: "#ddd",
    borderStyle: "dashed",
    width: "100%",
    height: 200,
  },
  imageContainer: { position: "relative", alignItems: "center", justifyContent: "center" },
  logoImage: { width: 150, height: 150, borderRadius: 12 },
  removeButton: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: "#ff4444",
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderContainer: { alignItems: "center" },
  placeholderText: { color: "#666", marginTop: 8, fontSize: 16, fontWeight: "500" },
  subText: { color: "#999", marginTop: 4, fontSize: 12 },
});