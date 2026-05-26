import { useEffect, useState, useCallback } from "react";
import * as SecureStore from "expo-secure-store";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { ResponseType } from "expo-auth-session";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  signInWithCredential,
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  UserCredential,
  updateProfile as firebaseUpdateProfile,
  deleteUser,
  sendEmailVerification
} from "firebase/auth";
import { auth } from "../service/firebase";

// IMPORTANT: Complete web browser session for proper OAuth flow
WebBrowser.maybeCompleteAuthSession();

type UserData = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
};

export default function useAuth() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isNewUser, setIsNewUser] = useState(false);

  // Google auth session with proper configuration for Android
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    // IMPORTANT: Use your Web Client ID from Google Cloud Console
    clientId: "220356389999-93edp2a616rlglg830fsdetuicq3pe0l.apps.googleusercontent.com",

    // CRITICAL FOR ANDROID: Add your Android Client ID
    // Get this from Google Cloud Console after creating Android OAuth Client
    // You MUST add SHA-1 fingerprint to Google Cloud Console for this to work
    androidClientId: "220356389999-93edp2a616rlglg830fsdetuicq3pe0l.apps.googleusercontent.com",

    // Optional: Add iOS Client ID if you have one
    // iosClientId: "YOUR_IOS_CLIENT_ID.apps.googleusercontent.com",

    // Add scopes if needed
    scopes: ["openid", "profile", "email"],

    // Response type for ID token
    responseType: ResponseType.IdToken,
  });

  // Load user from secure storage on initial load
  const loadUserFromStorage = useCallback(async () => {
    try {
      const userString = await SecureStore.getItemAsync("user");
      if (userString) {
        const userData: UserData = JSON.parse(userString);
        setUser(userData);
      }
    } catch (error) {
      console.error("Failed to load user from storage", error);
    }
  }, []);

  // Listen for Firebase auth changes
  useEffect(() => {
    loadUserFromStorage();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userData: UserData = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          emailVerified: firebaseUser.emailVerified,
        };
        setUser(userData);
        await SecureStore.setItemAsync("user", JSON.stringify(userData));
      } else {
        setUser(null);
        await SecureStore.deleteItemAsync("user");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadUserFromStorage]);

  // Email login
  const login = async (email: string, password: string): Promise<UserCredential> => {
    return await signInWithEmailAndPassword(auth, email, password);
  };

  // Email signup
  const signUp = async (email: string, password: string): Promise<UserCredential> => {
    return await createUserWithEmailAndPassword(auth, email, password);
  };

  // Send verification email
  const sendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  // Reload user to check verification status
  const reloadUser = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      const firebaseUser = auth.currentUser;
      const userData: UserData = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
        emailVerified: firebaseUser.emailVerified,
      };
      setUser(userData);
      await SecureStore.setItemAsync("user", JSON.stringify(userData));
    }
  };

  // Update display name
  const updateUserProfile = async (name: string) => {
    if (auth.currentUser) {
      await firebaseUpdateProfile(auth.currentUser, { displayName: name });
      setUser((prev) =>
        prev ? { ...prev, displayName: name } : prev
      );
    }
  };

  // Logout
  const logout = async () => {
    await signOut(auth);
    await SecureStore.deleteItemAsync("user");
    setUser(null);
  };

  // Google Sign-In - Handle response
  useEffect(() => {
    if (response?.type === "success") {
      const { id_token } = response.params;

      // Create Firebase credential with the ID token
      const credential = GoogleAuthProvider.credential(id_token);

      // Sign in with Firebase
      signInWithCredential(auth, credential)
        .then((result) => {
          console.log("Google sign-in successful:", result.user.email);

          // Check if this is a new user
          setIsNewUser(true);
        })
        .catch((error) => {
          console.error("Firebase sign-in error:", error);

          // Common Android errors:
          if (error.code === 'auth/invalid-credential') {
            console.error('Invalid credential - Check your SHA-1 fingerprint in Google Cloud Console');
          } else if (error.code === 'auth/account-exists-with-different-credential') {
            console.error('Account already exists with different sign-in method');
          }

          setIsNewUser(false);
        });
    } else if (response?.type === "error") {
      console.error("Google sign-in error:", response.error);

      // Android specific error - usually means SHA-1 fingerprint issue
      if (response.error?.message?.includes('DEVELOPER_ERROR')) {
        console.error('DEVELOPER_ERROR: This usually means SHA-1 fingerprint mismatch.');
        console.error('Steps to fix:');
        console.error('1. Run: eas credentials');
        console.error('2. Copy your SHA-1 fingerprint');
        console.error('3. Add it to Google Cloud Console AND Firebase Console');
      }

      setIsNewUser(false);
    }
  }, [response]);

  // Google Sign-In function - Returns promise for better control
  const signInWithGoogle = async (): Promise<boolean> => {
    try {
      if (!request) {
        console.error("Google Sign-In request not ready");
        return false;
      }

      const result = await promptAsync();

      if (result.type === "cancel") {
        console.log("User cancelled Google sign-in");
        return false;
      }

      if (result.type === "success") {
        return true;
      }

      return false;
    } catch (error) {
      console.error("Error during Google sign-in:", error);
      return false;
    }
  };

  // Delete account
  const deleteAccount = async () => {
    if (auth.currentUser) {
      await deleteUser(auth.currentUser);
      await signOut(auth);
      await SecureStore.deleteItemAsync("user");
      setUser(null);
    }
  };

  return {
    user,
    loading,
    login,
    logout,
    signInWithGoogle,
    signUp,
    updateUserProfile,
    deleteAccount,
    isNewUser,
    sendVerificationEmail,
    reloadUser,
  };
}