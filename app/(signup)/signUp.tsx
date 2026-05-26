import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  Alert
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import useAuth from "../../hooks/useAuth";
import { userCreate } from "../../service/api";
import { useRouter } from "expo-router";

export default function SignUp() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();
  const { user: authUser, signUp, updateUserProfile, signInWithGoogle, sendVerificationEmail } = useAuth();

  // --- Password Validation Logic ---
  const hasLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const isPasswordValid = hasLength && hasUpperCase && hasNumber && hasSpecialChar;

  // Handle email/password signup
  const handleSignUp = async () => {
    if (!isPasswordValid) {
      Alert.alert("Invalid Password", "Please meet all password requirements");
      return;
    }

    if (!name.trim()) {
      Alert.alert("Name Required", "Please enter your full name");
      return;
    }

    setLoading(true);
    try {
      const result = await signUp(email, password);

      // Create user in your backend
      await userCreate({
        name: name.trim(),
        email: email.toLowerCase(),
        uid: result.user.uid,
      });

      // Update Firebase profile
      await updateUserProfile(name.trim());

      // Send verification email
      await sendVerificationEmail();

      // Navigate to verify email screen
      router.replace("/(signup)/verify_email");
    } catch (error: any) {
      console.error("Sign up error:", error);

      // Handle specific Firebase errors
      let errorMessage = "Failed to create account. Please try again.";
      if (error.code === "auth/email-already-in-use") {
        errorMessage = "This email is already registered. Please sign in instead.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address.";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password is too weak.";
      }

      Alert.alert("Sign Up Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Handle Google Sign-In
  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      // Trigger Google sign-in
      const success = await signInWithGoogle();

      if (!success) {
        setLoading(false);
        return;
      }

      // Wait a bit for auth state to update
      // The actual user creation will happen in the useEffect below
    } catch (error) {
      console.error("Google sign-in error:", error);
      Alert.alert("Sign In Error", "Failed to sign in with Google. Please try again.");
      setLoading(false);
    }
  };

  // Watch for auth user changes after Google sign-in
  useEffect(() => {
    const createUserAfterGoogleAuth = async () => {
      if (authUser && loading) {
        try {
          // Create user in your backend
          await userCreate({
            name: authUser.displayName || "User",
            email: authUser.email || "",
            uid: authUser.uid,
          });

          // Navigate to pricing or home (Google accounts are usually verified, but we can check)
          // For now, let's assume Google auth is verified or let the _layout handle it
          // router.replace("/pricing/prices");
        } catch (error) {
          console.error("Error creating user after Google auth:", error);
          Alert.alert("Error", "Failed to complete sign up. Please try again.");
        } finally {
          setLoading(false);
        }
      }
    };

    createUserAfterGoogleAuth();
  }, [authUser, loading]);

  // Helper component for validation items
  const ValidationItem = ({ isValid, text }: { isValid: boolean; text: string }) => (
    <View style={styles.validationRow}>
      <Ionicons
        name={isValid ? "checkmark-circle" : "radio-button-off"}
        size={16}
        color={isValid ? "#10B981" : "#9CA3AF"}
        style={{ marginRight: 6 }}
      />
      <Text style={[styles.passwordHintText, isValid && styles.passwordHintTextValid]}>
        {text}
      </Text>
    </View>
  );

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.content}>
              {/* Header Section */}
              <View style={styles.headerSection}>
                <Text style={styles.appName}>JellyInvoice</Text>
                <View style={styles.taglineContainer}>
                  <Text style={styles.tagline}>🚀 Join thousands of users</Text>
                </View>
              </View>

              {/* Welcome Section */}
              <View style={styles.welcomeSection}>
                <Text style={styles.welcomeTitle}>Create an account</Text>
                <Text style={styles.welcomeSubtitle}>Sign up to get started with your invoicing journey</Text>
              </View>

              {/* Form Section */}
              <View style={styles.formSection}>
                {/* Name Input */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Full Name</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="person-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Enter your full name"
                      placeholderTextColor="#9CA3AF"
                      style={styles.textInput}
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                      editable={!loading}
                    />
                  </View>
                </View>

                {/* Email Input */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Email Address</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="mail-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Enter your email"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="email-address"
                      style={styles.textInput}
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!loading}
                    />
                  </View>
                </View>

                {/* Password Input */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Password</Text>
                  <View style={[
                    styles.inputWrapper,
                    password.length > 0 && !isPasswordValid ? { borderColor: '#EF4444' } : {}
                  ]}>
                    <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Create a strong password"
                      placeholderTextColor="#9CA3AF"
                      secureTextEntry={!showPassword}
                      style={[styles.textInput, styles.passwordInput]}
                      value={password}
                      onChangeText={setPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!loading}
                    />
                    <TouchableOpacity
                      style={styles.eyeIcon}
                      onPress={() => setShowPassword(!showPassword)}
                      disabled={loading}
                    >
                      <Ionicons
                        name={showPassword ? "eye-outline" : "eye-off-outline"}
                        size={20}
                        color="#6B7280"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Password Requirements */}
                <View style={styles.passwordHints}>
                  <Text style={styles.requirementsTitle}>Password must contain:</Text>
                  <View style={styles.requirementsGrid}>
                    <ValidationItem isValid={hasLength} text="8+ characters" />
                    <ValidationItem isValid={hasUpperCase} text="Uppercase letter" />
                    <ValidationItem isValid={hasNumber} text="One number" />
                    <ValidationItem isValid={hasSpecialChar} text="Special character" />
                  </View>
                </View>

                {/* Create Account Button */}
                <TouchableOpacity
                  style={[
                    styles.createButton,
                    (loading || !name || !email || !isPasswordValid) && styles.createButtonDisabled
                  ]}
                  onPress={handleSignUp}
                  disabled={loading || !name || !email || !isPasswordValid}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator color="white" size="small" />
                      <Text style={styles.loadingText}>Creating Account...</Text>
                    </View>
                  ) : (
                    <View style={styles.buttonContent}>
                      <Text style={styles.createButtonText}>Create Account</Text>
                      <Ionicons name="arrow-forward" size={20} color="white" />
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              {/* Divider */}
              <View style={styles.dividerContainer}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or continue with</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Social Buttons */}
              <View style={styles.socialSection}>
                <TouchableOpacity
                  style={styles.socialButton}
                  activeOpacity={0.7}
                  onPress={handleGoogleSignIn}
                  disabled={loading}
                >
                  <View style={styles.socialButtonContent}>
                    {loading ? (
                      <ActivityIndicator color="#EA4335" size="small" />
                    ) : (
                      <>
                        <Ionicons name="logo-google" size={22} color="#EA4335" />
                        <Text style={styles.socialButtonText}>Google</Text>
                      </>
                    )}
                  </View>
                </TouchableOpacity>
              </View>

              {/* Footer */}
              <View style={styles.footerSection}>
                <Text style={styles.footerText}>
                  Already have an account?{" "}
                  <Text
                    style={styles.signInLink}
                    onPress={() => router.push("/(signup)/mail_signUp")}
                  >
                    Sign In
                  </Text>
                </Text>
              </View>

              {/* Terms */}
              <View style={styles.termsSection}>
                <Text style={styles.termsText}>
                  By creating an account, you agree to our{" "}
                  <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                  <Text style={styles.termsLink}>Privacy Policy</Text>
                </Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 0 : 20,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1F2937',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  taglineContainer: {
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  tagline: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0369A1',
  },
  welcomeSection: {
    marginBottom: 32,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  formSection: {
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  inputIcon: {
    marginLeft: 16,
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    height: 52,
    fontSize: 16,
    color: '#1F2937',
    paddingRight: 16,
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    height: 52,
    justifyContent: 'center',
  },
  passwordHints: {
    marginTop: -12,
    marginBottom: 24,
    paddingLeft: 4,
  },
  requirementsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  requirementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  validationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: 4,
  },
  passwordHintText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  passwordHintTextValid: {
    color: '#10B981',
    fontWeight: '500',
  },
  createButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  createButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0.1,
    elevation: 0,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 32,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  socialSection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  socialButton: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  socialButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  socialButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 8,
  },
  footerSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  footerText: {
    fontSize: 16,
    color: '#6B7280',
  },
  signInLink: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  termsSection: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  termsText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 300,
  },
  termsLink: {
    color: '#3B82F6',
    fontWeight: '500',
  },
});