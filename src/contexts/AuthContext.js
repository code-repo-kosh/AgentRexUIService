import React, { createContext, useContext, useState, useEffect } from "react";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  linkWithCredential,
  OAuthProvider,
  EmailAuthProvider,
} from "firebase/auth";
import {
  auth,
  googleProvider,
  microsoftProvider,
} from "../components/Firebase/firebase";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // First, check if user is already logged in (from localStorage - for mock login)
    const savedUser = localStorage.getItem("user");
    const savedAuth = localStorage.getItem("isAuthenticated");
    const authProvider = localStorage.getItem("authProvider"); // Track which auth method was used

    if (savedUser && savedAuth === "true" && authProvider === "mock") {
      // Mock login session exists
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
      setLoading(false);
    }

    // Listen to Firebase auth state changes (for Google OAuth and other Firebase auth)
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in via Firebase (Google OAuth, etc.)
        const userData = {
          id: firebaseUser.uid,
          username: firebaseUser.email,
          name: firebaseUser.displayName || "User",
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL,
          role: "user",
        };

        setUser(userData);
        setIsAuthenticated(true);

        // Save to localStorage with Firebase provider tag
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("authProvider", "firebase");
      } else {
        // No Firebase user - but check if mock login exists
        const authProvider = localStorage.getItem("authProvider");

        if (authProvider === "firebase") {
          // Firebase user logged out, clear everything
          setUser(null);
          setIsAuthenticated(false);
          localStorage.removeItem("user");
          localStorage.removeItem("isAuthenticated");
          localStorage.removeItem("authProvider");
        }
        // If authProvider is "mock", don't clear it (mock login is still valid)
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const login = async (credentials) => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock authentication - in real app, validate with backend
      if (
        credentials.username === "test@test.com" &&
        credentials.password === "Abc@1234"
      ) {
        const userData = {
          id: 1,
          username: credentials.username,
          name: "Test User",
          role: "user",
        };

        setUser(userData);
        setIsAuthenticated(true);

        // Save to localStorage with mock provider tag
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("authProvider", "mock");

        return { success: true };
      } else {
        return { success: false, message: "Invalid credentials" };
      }
    } catch (error) {
      return { success: false, message: "Login failed" };
    }
  };

  const signup = async (email, password, displayName) => {
    try {
      // Create user with email and password
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Update profile with display name BEFORE returning
      if (displayName) {
        await updateProfile(result.user, {
          displayName: displayName,
        });

        // Manually update local state immediately to avoid showing "U"
        const userData = {
          id: result.user.uid,
          username: result.user.email,
          name: displayName, // Use the displayName we just set
          email: result.user.email,
          photoURL: result.user.photoURL,
          role: "user",
        };

        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("authProvider", "firebase");
      }

      // User info is also handled by onAuthStateChanged listener (backup)
      return { success: true, user: result.user };
    } catch (error) {
      console.error("Signup error:", error);
      let errorMessage = "Failed to create account";

      // Handle specific error codes
      switch (error.code) {
        case "auth/email-already-in-use":
          // Email exists - might be OAuth account needing password
          return {
            success: false,
            needsPasswordLink: true,
            email: email,
            password: password,
            displayName: displayName,
            message:
              "This email is already registered with Google or Microsoft. Would you like to add a password to your existing account?",
          };
        case "auth/invalid-email":
          errorMessage = "Invalid email address";
          break;
        case "auth/operation-not-allowed":
          errorMessage = "Email/password accounts are not enabled";
          break;
        case "auth/weak-password":
          errorMessage = "Password should be at least 6 characters";
          break;
        default:
          errorMessage = error.message || "Failed to create account";
      }

      return { success: false, message: errorMessage };
    }
  };

  const addPasswordToOAuthAccount = async (email, password, displayName) => {
    try {
      // First, check if user is already logged in
      if (!auth.currentUser) {
        return {
          success: false,
          message:
            "Please login with Google or Microsoft first, then try adding password.",
        };
      }

      // Check if password provider already exists
      const hasPassword = auth.currentUser.providerData.some(
        (p) => p.providerId === "password"
      );

      if (hasPassword) {
        return {
          success: false,
          message:
            "Password is already set for this account. Please use login instead.",
        };
      }

      // Create email/password credential
      const credential = EmailAuthProvider.credential(email, password);

      // Link the credential to current user
      const result = await linkWithCredential(auth.currentUser, credential);
      console.log("Password added to OAuth account successfully!", result);

      // Update display name if provided and not already set
      if (displayName && !result.user.displayName) {
        await updateProfile(result.user, {
          displayName: displayName,
        });
      }

      return { success: true, user: result.user };
    } catch (error) {
      console.error("Add password error:", error);
      let errorMessage = "Failed to add password";

      switch (error.code) {
        case "auth/provider-already-linked":
          errorMessage = "Password is already set for this account";
          break;
        case "auth/invalid-credential":
          errorMessage = "Invalid password format";
          break;
        case "auth/credential-already-in-use":
          errorMessage = "This password is already in use by another account";
          break;
        case "auth/requires-recent-login":
          errorMessage =
            "For security, please logout and login again with Google/Microsoft, then try setting password.";
          break;
        case "auth/weak-password":
          errorMessage = "Password should be at least 6 characters";
          break;
        default:
          errorMessage = error.message || "Failed to add password";
      }

      return { success: false, message: errorMessage };
    }
  };

  const loginWithEmail = async (email, password) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      // User info is handled by onAuthStateChanged listener
      return { success: true, user: result.user };
    } catch (error) {
      console.error("Email login error:", error);
      let errorMessage = "Failed to sign in";

      // Handle specific error codes
      switch (error.code) {
        case "auth/invalid-email":
          errorMessage = "Invalid email address";
          break;
        case "auth/user-disabled":
          errorMessage = "This account has been disabled";
          break;
        case "auth/user-not-found":
          errorMessage =
            "No account found with this email. Please sign up first or use Google/Microsoft login.";
          break;
        case "auth/wrong-password":
          errorMessage =
            "Incorrect password. If you signed up with Google or Microsoft, please use those login methods instead.";
          break;
        case "auth/invalid-credential":
          errorMessage =
            "Invalid email or password. If you signed up with Google or Microsoft, please use those login methods instead.";
          break;
        case "auth/invalid-login-credentials":
          errorMessage =
            "Invalid login credentials. If you signed up with Google or Microsoft, please use those login methods instead.";
          break;
        default:
          errorMessage = error.message || "Failed to sign in";
      }

      return { success: false, message: errorMessage };
    }
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // User info is handled by onAuthStateChanged listener
      return { success: true, user: result.user };
    } catch (error) {
      console.error("Google sign-in error:", error);
      let errorMessage = "Failed to sign in with Google";

      // Handle specific error codes
      switch (error.code) {
        case "auth/popup-closed-by-user":
          errorMessage = "Sign-in popup was closed";
          break;
        case "auth/cancelled-popup-request":
          errorMessage = "Sign-in was cancelled";
          break;
        case "auth/popup-blocked":
          errorMessage = "Sign-in popup was blocked by browser";
          break;
        case "auth/unauthorized-domain":
          errorMessage = "This domain is not authorized for OAuth operations";
          break;
        case "auth/account-exists-with-different-credential":
          // Account exists - extract credential for linking
          const email = error.customData?.email;
          const credential = OAuthProvider.credentialFromError(error);

          console.log("Google account linking needed:", {
            email,
            hasCredential: !!credential,
          });

          // Return special response to trigger linking flow
          return {
            success: false,
            needsLinking: true,
            email: email,
            credential: credential,
            provider: "google",
            message: `An account with ${email} already exists. Attempting to link your Google account...`,
          };
        default:
          errorMessage = error.message || "Failed to sign in with Google";
      }

      return { success: false, message: errorMessage };
    }
  };

  const linkGoogleAccount = async (credential) => {
    try {
      if (!auth.currentUser) {
        return { success: false, message: "Please login first" };
      }

      // Link the Google credential to current user
      const result = await linkWithCredential(auth.currentUser, credential);
      console.log("Google account linked successfully!", result);

      return { success: true, user: result.user };
    } catch (error) {
      console.error("Google account linking error:", error);
      let errorMessage = "Failed to link Google account";

      switch (error.code) {
        case "auth/provider-already-linked":
          errorMessage = "Google account is already linked";
          break;
        case "auth/credential-already-in-use":
          errorMessage =
            "This Google account is already linked to another user";
          break;
        case "auth/invalid-credential":
          errorMessage = "Invalid Google credential. Please try again.";
          break;
        default:
          errorMessage = error.message || "Failed to link Google account";
      }

      return { success: false, message: errorMessage };
    }
  };

  const loginWithMicrosoft = async () => {
    try {
      const result = await signInWithPopup(auth, microsoftProvider);
      // User info is handled by onAuthStateChanged listener
      return { success: true, user: result.user };
    } catch (error) {
      console.error("Microsoft sign-in error:", error);
      let errorMessage = "Failed to sign in with Microsoft";

      // Handle specific error codes
      switch (error.code) {
        case "auth/popup-closed-by-user":
          errorMessage = "Sign-in popup was closed";
          break;
        case "auth/cancelled-popup-request":
          errorMessage = "Sign-in was cancelled";
          break;
        case "auth/popup-blocked":
          errorMessage =
            "Sign-in popup was blocked by browser, please allow popups in your browser settings";
          break;
        case "auth/unauthorized-domain":
          errorMessage = "This domain is not authorized for OAuth operations";
          break;
        case "auth/account-exists-with-different-credential":
          // Account exists - extract credential for linking
          const email = error.customData?.email;
          const credential = OAuthProvider.credentialFromError(error);

          console.log("Account linking needed:", {
            email,
            hasCredential: !!credential,
            errorCustomData: error.customData,
          });

          // Return special response to trigger linking flow
          return {
            success: false,
            needsLinking: true,
            email: email,
            credential: credential,
            message: `An account with ${email} already exists. Attempting to link your Microsoft account...`,
          };
        default:
          errorMessage = error.message || "Failed to sign in with Microsoft";
      }

      return { success: false, message: errorMessage, error };
    }
  };

  const linkMicrosoftAccount = async (credential) => {
    try {
      if (!auth.currentUser) {
        return { success: false, message: "Please login first" };
      }

      // Link the Microsoft credential to current user
      const result = await linkWithCredential(auth.currentUser, credential);
      console.log("Microsoft account linked successfully!", result);

      return { success: true, user: result.user };
    } catch (error) {
      console.error("Account linking error:", error);
      let errorMessage = "Failed to link Microsoft account";

      switch (error.code) {
        case "auth/provider-already-linked":
          errorMessage = "Microsoft account is already linked";
          break;
        case "auth/credential-already-in-use":
          errorMessage =
            "This Microsoft account is already linked to another user";
          break;
        case "auth/invalid-credential":
          errorMessage = "Invalid Microsoft credential. Please try again.";
          break;
        default:
          errorMessage = error.message || "Failed to link Microsoft account";
      }

      return { success: false, message: errorMessage };
    }
  };

  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error) {
      console.error("Password reset error:", error);
      let errorMessage = "Failed to send password reset email";

      // Handle specific error codes
      switch (error.code) {
        case "auth/invalid-email":
          errorMessage = "Invalid email address";
          break;
        case "auth/user-not-found":
          // Don't reveal if user exists for security
          // Still return success to prevent email enumeration
          return { success: true };
        case "auth/too-many-requests":
          errorMessage = "Too many requests. Please try again later";
          break;
        case "auth/network-request-failed":
          errorMessage = "Network error. Please check your connection";
          break;
        default:
          errorMessage = error.message || "Failed to send password reset email";
      }

      return { success: false, message: errorMessage };
    }
  };

  const logout = async () => {
    try {
      const authProvider = localStorage.getItem("authProvider");

      // Sign out from Firebase if user was authenticated via Firebase
      if (authProvider === "firebase") {
        await signOut(auth);
        // State cleanup is handled by onAuthStateChanged listener
      } else {
        // Mock login - clear state manually
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem("user");
        localStorage.removeItem("isAuthenticated");
        localStorage.removeItem("authProvider");
      }

      return { success: true };
    } catch (error) {
      console.error("Logout error:", error);
      return { success: false, message: "Failed to logout" };
    }
  };

  const value = {
    isAuthenticated,
    user,
    loading,
    login,
    signup,
    addPasswordToOAuthAccount,
    loginWithEmail,
    loginWithGoogle,
    linkGoogleAccount,
    loginWithMicrosoft,
    linkMicrosoftAccount,
    resetPassword,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
