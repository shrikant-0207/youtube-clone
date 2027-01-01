import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { provider, auth } from "./firebase";
import axiosInstance from "./axiosinstance";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const syncPromiseRef = useRef(null);

  const login = (userdata) => {
    setUser(userdata);
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(userdata));
    }
  };

  const syncWithBackend = async (firebaseuser) => {
    if (syncPromiseRef.current) {
      return syncPromiseRef.current;
    }
    const promise = (async () => {
      const token = await firebaseuser.getIdToken(true);
      const payload = {
        name:
          firebaseuser.displayName ||
          firebaseuser.email?.split("@")[0] ||
          "User",
        image: firebaseuser.photoURL || "",
      };
      const response = await axiosInstance.post("/user/login", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      login(response.data.result);
      return response.data.result;
    })();
    syncPromiseRef.current = promise;
    try {
      return await promise;
    } finally {
      syncPromiseRef.current = null;
    }
  };

  const logout = async () => {
    setUser(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
    }
    try {
      await signOut(auth);
      toast.success("Signed out");
    } catch (error) {
      console.error("Error during sign out:", error);
    }
  };

  const handlegooglesignin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const dbUser = await syncWithBackend(result.user);
      toast.success(`Welcome, ${dbUser?.name || "user"}!`);
      return true;
    } catch (error) {
      console.error("Google sign-in error:", error);
      const code = error?.code || "";
      if (code === "auth/unauthorized-domain") {
        toast.error(
          "This domain is not authorized in Firebase Auth. Add localhost to Authorized domains."
        );
      } else if (code === "auth/operation-not-allowed") {
        toast.error(
          "Google sign-in is not enabled in Firebase Authentication settings yet."
        );
      } else if (code !== "auth/popup-closed-by-user") {
        toast.error("Google sign-in failed. Please try again.");
      }
      return false;
    }
  };

  const handleEmailSignIn = async (email, password) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const dbUser = await syncWithBackend(result.user);
      toast.success(`Welcome back, ${dbUser?.name || "user"}!`);
      return { ok: true };
    } catch (error) {
      const code = error?.code || "";
      let message = "Invalid email or password.";
      if (code === "auth/operation-not-allowed") {
        message = "Email/Password sign-in is not enabled in Firebase Auth.";
      } else if (code === "auth/too-many-requests") {
        message = "Too many attempts. Please wait a moment and try again.";
      }
      toast.error(message);
      return { ok: false, message };
    }
  };

  const handleEmailSignUp = async (name, email, password) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (name?.trim()) {
        await updateProfile(result.user, { displayName: name.trim() });
      }
      const dbUser = await syncWithBackend(result.user);
      toast.success(`Account created! Welcome, ${dbUser?.name || "user"}!`);
      return { ok: true };
    } catch (error) {
      const code = error?.code || "";
      let message = "Could not create account.";
      if (code === "auth/email-already-in-use") {
        message = "An account with this email already exists. Try signing in instead.";
      } else if (code === "auth/weak-password") {
        message = "Password must be at least 6 characters.";
      } else if (code === "auth/operation-not-allowed") {
        message = "Email/Password sign-up is not enabled in Firebase Auth.";
      } else if (error?.response?.status === 429) {
        message = "Too many requests. Please refresh and try again.";
      }
      toast.error(message);
      return { ok: false, message };
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseuser) => {
      if (firebaseuser) {
        try {
          await syncWithBackend(firebaseuser);
        } catch (error) {
          console.error("Backend auth sync error:", error);
        }
      } else {
        setUser(null);
        if (typeof window !== "undefined") {
          localStorage.removeItem("user");
        }
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        authReady,
        login,
        logout,
        handlegooglesignin,
        handleEmailSignIn,
        handleEmailSignUp,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
