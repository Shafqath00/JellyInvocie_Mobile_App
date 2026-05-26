// authHelper.ts
import { auth } from "../service/firebase";
import { onAuthStateChanged } from "firebase/auth";

export const getUserToken = async (): Promise<string> => {
  const user = auth.currentUser;
  if (user) {
    try {
      // forceRefresh: true ensures we get a valid token even if the cached one is expired
      const token = await user.getIdToken(true);
      // console.log("🔑 Token obtained:", token);
      return token;
    } catch (error) {
      console.error("Error getting token from current user:", error);
      throw error;
    }
  }

  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();
      if (user) {
        try {
          const token = await user.getIdToken(true);
          // console.log("🔑 Token obtained via listener:", token);
          resolve(token);
        } catch (err) {
          reject(err);
        }
      } else {
        reject(new Error("User not authenticated"));
      }
    });
  });
};
