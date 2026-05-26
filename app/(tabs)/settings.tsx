import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  TextInput,
  Linking,
  Modal,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import useAuth from '../../hooks/useAuth';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { UpdateUserData, userData } from '../../service/api';
import { useRouter } from 'expo-router';
import { Ionicons } from "@expo/vector-icons";

export default function SettingsScreen() {
  const { user, logout, deleteAccount } = useAuth();
  const router = useRouter();

  // State for various settings
  const [notifications, setNotifications] = useState(true);
  const [defaultCurrency, setDefaultCurrency] = useState('USD');
  const [taxRate, setTaxRate] = useState(0);
  const [plan, setPlan] = useState('basic');
  const [save, setSave] = useState(false);
  const [originalData, setOriginalData] = useState<any>({});
  const [companyModalVisible, setCompanyModalVisible] = useState(false);
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);

  // Company info state
  const [companyInfo, setCompanyInfo] = useState({
    Name: '',
    address: '',
    number: '',
    Email: '',
    Country: '',
  });

  useEffect(() => {
    if (!originalData) return;

    const isChanged =
      taxRate !== originalData.taxRate ||
      defaultCurrency !== originalData.defaultCurrency ||
      JSON.stringify(companyInfo) !== JSON.stringify(originalData.companyInfo);

    setSave(isChanged);
  }, [taxRate, defaultCurrency, companyInfo, originalData]);


  const currencies = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY'];

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const data = await userData();
        const user = data?.user;

        const loadedData = {
          companyInfo: {
            Name: user?.profile?.from?.Name || "",
            address: user?.profile?.from?.address || "",
            number: user?.profile?.from?.number || "",
            Email: user?.profile?.from?.Email || "",
            Country: user?.profile?.from?.Country || "",
          },
          defaultCurrency: user?.defaultCurrency || "USD",
          taxRate: user?.taxRate || 0,
        };

        setCompanyInfo(loadedData.companyInfo);
        setDefaultCurrency(loadedData.defaultCurrency);
        setTaxRate(loadedData.taxRate);
        setPlan(user?.subscription?.plan || "basic");

        // Keep a clean copy for comparison
        setOriginalData(loadedData);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, []);


  const handleLogout = async () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleSaveChanges = async () => {
    try {
      await UpdateUserData(companyInfo, taxRate, defaultCurrency);
      setOriginalData({ taxRate, defaultCurrency, companyInfo });
      setSave(false);
      Alert.alert("Success", "Settings updated successfully!");
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to update settings.");
    }
  };


  const SettingItem: React.FC<{
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightComponent?: React.ReactNode;
    showArrow?: boolean;
    isLast?: boolean;
    icon?: string;
    iconColor?: string;
  }> = ({ title, subtitle, onPress, rightComponent, showArrow = false, isLast = false, icon, iconColor = '#FFFFFF' }) => (
    <TouchableOpacity
      className={`flex-row items-center px-4 py-4 ${!isLast ? 'border-b border-gray-100' : ''}`}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      {icon && (
        <View className="w-10 h-10 rounded-full bg-black items-center justify-center mr-4">
          <Ionicons name={icon as any} size={20} color={iconColor} />
        </View>
      )}
      <View className="flex-1 mr-3">
        <Text className="text-base font-semibold text-gray-800 mb-0.5">{title}</Text>
        {subtitle && <Text className="text-sm text-gray-500">{subtitle}</Text>}
      </View>
      <View className="flex-row items-center">
        {rightComponent}
        {showArrow && <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />}
      </View>
    </TouchableOpacity>
  );

  const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
    <Text className="text-sm font-bold text-gray-500 uppercase ml-6 mt-6 mb-3 tracking-wider">{title}</Text>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-white">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="px-6 pt-4 pb-6 bg-white border-b border-gray-200">
            <Text className="text-3xl font-extrabold text-gray-900 tracking-tight">Settings</Text>
          </View>

          {/* User Profile Section */}
          <View className="mx-4 mt-6">
            <View className="bg-white p-5 rounded-2xl shadow-md border border-gray-100 flex-row items-center">
              <View className="relative mr-4">
                <View className="w-16 h-16 rounded-full bg-black justify-center items-center border-2 border-white shadow-sm">
                  <Text className="text-white text-2xl font-bold">
                    {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                  </Text>
                </View>
                <View className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-green-500 border-2 border-white" />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-bold text-gray-900 mb-0.5">
                  {user?.displayName || 'User Name'}
                </Text>
                <Text className="text-sm text-gray-500 mb-2">
                  {user?.email || 'user@example.com'}
                </Text>
                <View className="bg-black px-3 py-1 rounded-lg self-start border border-blue-100">
                  <Text className="text-xs font-bold text-white uppercase tracking-wider">
                    {plan} Plan
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                className="w-10 h-10 bg-gray-50 rounded-full items-center justify-center"
                onPress={() => Alert.alert('Edit Profile', 'Profile editing coming soon')}
              >
                <Ionicons name="pencil" size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Account Settings */}
          <SectionHeader title="Account Settings" />
          <View className="bg-white mx-4 rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <SettingItem
              title="Subscription Plan"
              subtitle="Manage your subscription"
              icon="card-outline"
              onPress={() => {
                try {
                  router.push("/pricing/prices");
                } catch (error) {
                  console.error('Navigation error:', error);
                  Alert.alert('Navigation Error', 'Unable to navigate to pricing page.');
                }
              }}
              showArrow={true}
              isLast={true}
              rightComponent={
                <View className="bg-black px-3 py-1 rounded-lg">
                  <Text className="text-xs font-bold text-white uppercase">
                    {plan}
                  </Text>
                </View>
              }
            />
          </View>

          {/* Business Settings */}
          <SectionHeader title="Business Settings" />
          <View className="bg-white mx-4 rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <SettingItem
              title="Company Information"
              subtitle="Update business details"
              icon="business-outline"
              onPress={() => setCompanyModalVisible(true)}
              showArrow={true}
            />
            <SettingItem
              title="Default Currency"
              subtitle={defaultCurrency}
              icon="cash-outline"
              onPress={() => setCurrencyModalVisible(true)}
              showArrow={true}
            />
            <SettingItem
              title="Default Tax Rate"
              subtitle="Set your default tax percentage"
              icon="calculator-outline"
              rightComponent={
                <View className="flex-row items-center bg-gray-50 rounded-xl border border-gray-200 px-3 py-2">
                  <TextInput
                    className="text-base font-semibold text-gray-900 w-12 text-center p-0"
                    value={taxRate.toString()}
                    onChangeText={(value) => setTaxRate(Number(value))}
                    keyboardType="numeric"
                    maxLength={5}
                    selectTextOnFocus
                  />
                  <Text className="text-gray-500 font-medium ml-1">%</Text>
                </View>
              }
              isLast={true}
            />
          </View>

          {/* Security & Support */}
          <SectionHeader title="Security & Support" />
          <View className="bg-white mx-4 rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <SettingItem
              title="Change Password"
              subtitle="Update your security credentials"
              icon="lock-closed-outline"
              onPress={() => Alert.alert('Change Password', 'Password change functionality will be implemented here.')}
              showArrow={true}
            />
            <SettingItem
              title="Privacy Policy"
              subtitle="Read our privacy policy"
              icon="shield-checkmark-outline"
              onPress={() => Alert.alert('Privacy Policy', 'Privacy policy will be displayed here.')}
              showArrow={true}
            />
            <SettingItem
              title="Terms of Service"
              subtitle="Read terms of service"
              icon="document-text-outline"
              onPress={() => Alert.alert('Terms of Service', 'Terms of service will be displayed here.')}
              showArrow={true}
              isLast={true}
            />
          </View>

          {/* Save Changes Button */}
          {save && (
            <View className="mx-4 mt-6 mb-2">
              <TouchableOpacity
                className="py-4 bg-blue-600 rounded-2xl items-center shadow-lg shadow-blue-200"
                onPress={handleSaveChanges}
                activeOpacity={0.8}
              >
                <Text className="text-white text-lg font-bold">Save Changes</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Logout Button */}
          <View className="mx-4 mt-4 mb-8">
            <TouchableOpacity
              className="py-4 bg-white border shadow-md border-red-100 rounded-2xl items-center flex-row justify-center"
              onPress={handleLogout}
              activeOpacity={0.8}
            >
              <Ionicons name="log-out-outline" size={20} color="#EF4444" style={{ marginRight: 8 }} />
              <Text className="text-red-500 text-base font-bold">Sign Out</Text>
            </TouchableOpacity>
          </View>

          <View className="mx-4 mb-12 items-center">
            <Text className="text-gray-400 text-sm font-medium">
              Created by <Text onPress={() => Linking.openURL('https://jellylabs.co.uk')} className="text-blue-500 font-bold">JellyLabs</Text>
            </Text>
            <Text className="text-gray-300 text-xs mt-1">v1.0.0</Text>
          </View>

          <View className="h-10" />

          {/* Company Information Modal */}
          <Modal
            visible={companyModalVisible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setCompanyModalVisible(false)}
          >
            <View className="flex-1 bg-white">
              <View className="flex-row justify-between items-center px-5 py-4 bg-white border-b border-gray-100">
                <TouchableOpacity
                  onPress={() => setCompanyModalVisible(false)}
                  className="p-2 -ml-2"
                >
                  <Text className="text-base text-gray-500 font-medium">Cancel</Text>
                </TouchableOpacity>
                <Text className="text-lg font-bold text-gray-900">Company Details</Text>
                <TouchableOpacity
                  onPress={() => {
                    setCompanyModalVisible(false);
                    setSave(true);
                  }}
                  className="p-2 -mr-2"
                >
                  <Text className="text-base text-blue-600 font-bold">Done</Text>
                </TouchableOpacity>
              </View>
              <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                className="flex-1"
                keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
              >
                <ScrollView
                  className="flex-1 p-5"
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View className="bg-white p-4 rounded-2xl shadow-md border border-gray-100 mb-6">
                    <View className="mb-4">
                      <Text className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Company Name</Text>
                      <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-base text-gray-900"
                        value={companyInfo.Name}
                        onChangeText={(text) => setCompanyInfo({ ...companyInfo, Name: text })}
                        placeholder="e.g. Acme Corp"
                        placeholderTextColor="#9CA3AF"
                      />
                    </View>
                    <View className="mb-4">
                      <Text className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Address</Text>
                      <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-base text-gray-900"
                        style={{ minHeight: 100 }}
                        value={companyInfo.address}
                        onChangeText={(text) => setCompanyInfo({ ...companyInfo, address: text })}
                        placeholder="123 Business St..."
                        placeholderTextColor="#9CA3AF"
                        multiline
                        textAlignVertical="top"
                      />
                    </View>
                    <View className="mb-4">
                      <Text className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Phone</Text>
                      <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-base text-gray-900"
                        value={companyInfo.number}
                        onChangeText={(text) => setCompanyInfo({ ...companyInfo, number: text })}
                        placeholder="+1 (555) 000-0000"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="phone-pad"
                      />
                    </View>
                    <View>
                      <Text className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Email</Text>
                      <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-base text-gray-900"
                        value={companyInfo.Email}
                        onChangeText={(text) => setCompanyInfo({ ...companyInfo, Email: text })}
                        placeholder="contact@company.com"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="email-address"
                        autoCapitalize="none"
                      />
                    </View>
                  </View>
                </ScrollView>
              </KeyboardAvoidingView>
            </View>
          </Modal>
          {/* Currency Selection Modal */}
          <Modal
            visible={currencyModalVisible}
            animationType="fade"
            transparent={true}
            onRequestClose={() => setCurrencyModalVisible(false)}
          >
            <View className="flex-1 bg-black/40 justify-center px-5">
              <View className="bg-white rounded-3xl max-h-[500px] shadow-2xl overflow-hidden">
                <View className="flex-row justify-between items-center px-5 py-4 border-b border-gray-100 bg-gray-50">
                  <Text className="text-lg font-bold text-gray-900">Select Currency</Text>
                  <TouchableOpacity
                    onPress={() => setCurrencyModalVisible(false)}
                    className="w-8 h-8 rounded-full bg-gray-200 justify-center items-center"
                  >
                    <Ionicons name="close" size={20} color="#4B5563" />
                  </TouchableOpacity>
                </View>
                <ScrollView showsVerticalScrollIndicator={false}>
                  {currencies.map((currency, index) => (
                    <TouchableOpacity
                      key={currency}
                      className={`flex-row justify-between items-center px-6 py-4 ${defaultCurrency === currency ? 'bg-blue-50' : 'bg-white'} ${index !== currencies.length - 1 ? 'border-b border-gray-100' : ''}`}
                      onPress={() => {
                        setDefaultCurrency(currency);
                        setCurrencyModalVisible(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <View className="flex-row items-center">
                        <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${defaultCurrency === currency ? 'bg-blue-100' : 'bg-gray-100'}`}>
                          <Text className={`text-base font-bold ${defaultCurrency === currency ? 'text-blue-600' : 'text-gray-600'}`}>
                            {currency.substring(0, 1)}
                          </Text>
                        </View>
                        <Text className={`text-base font-semibold ${defaultCurrency === currency ? 'text-blue-700' : 'text-gray-700'}`}>
                          {currency}
                        </Text>
                      </View>
                      {defaultCurrency === currency && (
                        <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
          </Modal>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}