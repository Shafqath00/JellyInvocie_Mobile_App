import { View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export default function Prices() {
    return (
        <SafeAreaProvider>
            <SafeAreaView className="flex-1 bg-white">
                {/* Header */}
                <View className="px-6 py-4 bg-white border-b border-gray-300">
                    <View className="flex-row items-center">
                        <TouchableOpacity 
                            onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/home" )}
                            className="mr-4 p-2 -ml-2"
                        >
                            <Ionicons name="arrow-back" size={24} color="#374151" />
                        </TouchableOpacity>
                        <Text className="text-2xl font-semibold text-gray-900">
                            Pricing
                        </Text>
                    </View>
                </View>

                {/* Pricing Cards */}
                <View className="flex-1 px-6 py-8">
                    <Text className="text-center text-gray-600 mb-8 text-base">
                        Choose the perfect plan for your invoicing needs
                    </Text>

                    <View className="space-y-4">
                        {/* Free Plan */}
                        <View className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                            <View className="flex-row items-center justify-between mb-4">
                                <View>
                                    <Text className="text-xl font-semibold text-gray-900">
                                        Free
                                    </Text>
                                    <Text className="text-gray-500 mt-1">
                                        Perfect for getting started
                                    </Text>
                                </View>
                                <View className="items-end">
                                    <Text className="text-3xl font-bold text-gray-900">
                                        $0
                                    </Text>
                                    <Text className="text-gray-500 text-sm">
                                        forever
                                    </Text>
                                </View>
                            </View>

                            <View className="mb-6">
                                <View className="flex-row items-center mb-2">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">5 invoices per month</Text>
                                </View>
                                <View className="flex-row items-center mb-2">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">Limited Downlaods</Text>
                                </View>
                                <View className="flex-row items-center mb-2">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">Limited Edits</Text>
                                </View>
                                <View className="flex-row items-center mb-2">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">Limited Invoice items (5)</Text>
                                </View>
                                <View className="flex-row items-center">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">Watermarks on invoices</Text>
                                </View>
                            </View>

                            <TouchableOpacity className="bg-gray-100 py-4 rounded-xl">
                                <Text className="text-center text-gray-700 font-medium">
                                    Current Plan
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Pro Plan */}
                        <View className="bg-white rounded-2xl p-6 mt-6 border-2 border-blue-500 shadow-sm relative">
                            {/* Popular Badge */}
                            <View className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                <View className="bg-blue-500 px-4 py-1 rounded-full">
                                    <Text className="text-white text-xs font-medium">
                                        MOST POPULAR
                                    </Text>
                                </View>
                            </View>

                            <View className="flex-row items-center justify-between mb-4 mt-2">
                                <View>
                                    <Text className="text-xl font-semibold text-gray-900">
                                        Pro
                                    </Text>
                                    <Text className="text-gray-500 mt-1">
                                        For growing businesses
                                    </Text>
                                </View>
                                <View className="items-end">
                                    <Text className="text-3xl font-bold text-blue-600">
                                        $5
                                    </Text>
                                    <Text className="text-gray-500 text-sm">
                                        per month
                                    </Text>
                                </View>
                            </View>

                            <View className="mb-6">
                                <View className="flex-row items-center mb-2">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">Unlimited invoices</Text>
                                </View>
                                <View className="flex-row items-center mb-2">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">Unlimited Download</Text>
                                </View>
                                <View className="flex-row items-center mb-2">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">Unlimited Edits</Text>
                                </View>
                                <View className="flex-row items-center mb-2">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">Unlimited Invoice items</Text>
                                </View>
                                <View className="flex-row items-center">
                                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                                    <Text className="text-gray-700 ml-3">No Watermarks</Text>
                                </View>
                            </View>

                            <TouchableOpacity className="bg-blue-500 py-4 rounded-xl">
                                <Text className="text-center text-white font-semibold">
                                    Upgrade to Pro
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Footer Text */}
                    <Text className="text-center text-gray-500 text-sm mt-8">
                        All plans include secure data storage and 99.9% uptime
                    </Text>
                </View>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}