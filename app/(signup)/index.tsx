import React from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Image,
  Platform
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import useAuth from "../../hooks/useAuth";
import { Images } from "../../assets/img";

const { width } = Dimensions.get('window');

export default function index() {
  const router = useRouter();
  const { signInWithGoogle } = useAuth();

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <SafeAreaView className="flex-1 bg-slate-50">
        <View className="flex-1 px-6 pt-4">
          {/* Header Section */}
          <View className="items-center mb-10">
            <Text className="text-4xl font-extrabold text-gray-800 tracking-tight mb-2">
              JellyInvoice
            </Text>
            <View className="bg-indigo-50 px-4 py-1.5 rounded-full">
              <Text className="text-sm font-semibold text-indigo-600">
                ✨ Invoice made simple
              </Text>
            </View>
          </View>

          {/* Main Content */}
          <View className="flex-1 justify-center items-center mb-10">
            <View className="mb-8">
              <View className="w-40 h-40 bg-blue-50 rounded-full justify-center items-center shadow-lg shadow-blue-200">
                {/* <Ionicons name="document-text" size={120} color="#3B82F6" /> */}
                <Image source={Images.jellylabs} className="w-32 h-32" resizeMode="contain" />
              </View>
            </View>

            <View className="items-center px-5">
              <Text className="text-3xl font-bold text-gray-800 text-center mb-4 tracking-tight">
                Create Invoice easily
              </Text>
              <Text className="text-base text-gray-500 text-center leading-6 max-w-[100%]">
                JellyInvoice is a simple and easy to use invoice creator. Perfect for small businesses and freelancers who need professional invoices.
              </Text>
            </View>
          </View>

          {/* Buttons Section */}
          <View className="pb-5">
            <TouchableOpacity
              className="w-full h-14 bg-blue-500 rounded-2xl mb-4 shadow-md shadow-blue-500 justify-center items-center flex-row"
              onPress={() => router.push("/(signup)/mail_signUp")}
              activeOpacity={0.8}
            >
              <View className="absolute left-6">
                <Ionicons name="mail" size={22} color="white" />
              </View>
              <Text className="text-white text-base font-semibold">
                Continue with Email
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="w-full h-14 bg-white border border-gray-200 rounded-2xl mb-4 shadow-md justify-center items-center flex-row"
              onPress={signInWithGoogle}
              activeOpacity={0.8}
            >
              <View className="absolute left-6">
                <Ionicons name="logo-google" size={22} color="#1F2937" />
              </View>
              <Text className="text-gray-800 text-base font-semibold">
                Continue with Google
              </Text>
            </TouchableOpacity>

            <View className="items-center mt-2">
              <Text className="text-base text-gray-500">
                Don't have an account?{" "}
                <Text
                  className="text-blue-500 font-semibold"
                  onPress={() => router.push("/(signup)/signUp")}
                >
                  Sign Up
                </Text>
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}