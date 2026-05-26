import React, { useState, useEffect } from "react";
import {
    Text,
    View,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
    StatusBar,
    Alert,
    Image
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import useAuth from "../../hooks/useAuth";
import { useRouter } from "expo-router";

export default function VerifyEmail() {

    const router = useRouter();
    const { user, sendVerificationEmail, reloadUser, logout } = useAuth();
    const [loading, setLoading] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    const handleResendEmail = async () => {
        if (resendCooldown > 0) return;

        setLoading(true);
        try {
            await sendVerificationEmail();
            Alert.alert("Email Sent", "Verification email has been resent. Please check your inbox.");
            setResendCooldown(60); // 60 seconds cooldown
        } catch (error: any) {
            console.error("Error sending verification email:", error);
            if (error.code === 'auth/too-many-requests') {
                Alert.alert("Too Many Requests", "Please wait a while before trying again.");
            } else {
                Alert.alert("Error", "Failed to send verification email.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCheckVerification = async () => {
        setLoading(true);
        try {
            await reloadUser();
            if (user?.emailVerified) {
                Alert.alert("Success", "Email verified successfully!");
                router.replace("/(tabs)/home");
                // Navigation will be handled by the auth guard in _layout or useEffect
            } else {
                Alert.alert("Not Verified", "Email is not verified yet. Please check your inbox and click the link.");
            }
        } catch (error) {
            console.error("Error checking verification:", error);
            Alert.alert("Error", "Failed to check verification status.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
            router.replace("/(signup)");
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    return (
        <SafeAreaProvider>
            <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
            <SafeAreaView style={styles.container}>
                <View style={styles.content}>
                    <View style={styles.iconContainer}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="mail-unread-outline" size={48} color="#3B82F6" />
                        </View>
                    </View>

                    <Text style={styles.title}>Verify your email</Text>
                    <Text style={styles.subtitle}>
                        We've sent a verification email to{'\n'}
                        <Text style={styles.emailText}>{user?.email}</Text>
                    </Text>
                    <Text style={styles.description}>
                        Please click the link in the email to verify your account and access the app.
                    </Text>

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={handleCheckVerification}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="white" size="small" />
                            ) : (
                                <Text style={styles.primaryButtonText}>I've Verified My Email</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.secondaryButton, resendCooldown > 0 && styles.disabledButton]}
                            onPress={handleResendEmail}
                            disabled={loading || resendCooldown > 0}
                        >
                            <Text style={[styles.secondaryButtonText, resendCooldown > 0 && styles.disabledButtonText]}>
                                {resendCooldown > 0 ? `Resend Email (${resendCooldown}s)` : "Resend Verification Email"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.textButton}
                            onPress={handleLogout}
                            disabled={loading}
                        >
                            <Text style={styles.textButtonText}>Back to Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    content: {
        flex: 1,
        padding: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainer: {
        marginBottom: 32,
    },
    iconCircle: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#1F2937',
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#4B5563',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 24,
    },
    emailText: {
        fontWeight: '700',
        color: '#1F2937',
    },
    description: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 48,
        lineHeight: 20,
        maxWidth: '80%',
    },
    buttonContainer: {
        width: '100%',
        gap: 16,
    },
    primaryButton: {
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
    primaryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: 'white',
        borderRadius: 12,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#E5E7EB',
    },
    secondaryButtonText: {
        color: '#4B5563',
        fontSize: 16,
        fontWeight: '600',
    },
    disabledButton: {
        borderColor: '#F3F4F6',
        backgroundColor: '#F9FAFB',
    },
    disabledButtonText: {
        color: '#9CA3AF',
    },
    textButton: {
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textButtonText: {
        color: '#6B7280',
        fontSize: 14,
        fontWeight: '500',
    },
});
