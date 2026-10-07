"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { auth } from "@/context/firebase";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
} from "firebase/auth";
import axios from "axios";

import { isAdminUser } from "@/utils/admin";

const LoginPage: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const storeUser = async (user: any) => {
    try {
      await axios.post("/api/users", {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || "",
      });
    } catch (err) {
      console.error("Error storing user in DB:", err);
    }
  };

  const redirectUser = (user: any) => {
    if (isAdminUser(user)) {
      router.push("/admin/orders");
    } else {
      router.push("/");
    }
  };

  const handleEmailLogin = async () => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await storeUser(user);
      setError(null);
      redirectUser(user);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth) {
      setError("Authentication service is not available");
      return;
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      await storeUser(user);
      setError(null);
      redirectUser(user);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && isAdminUser(user)) {
        // If user visits login page while already logged in as admin, redirect to admin dashboard
        router.push("/admin/orders");
      }
    });
    return () => unsubscribe();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#FAF5ED] text-[#132E27] flex items-center justify-center px-4 py-12">
      <motion.div
        className="bg-white border border-[#E8DFC8] shadow-xl rounded-3xl max-w-md w-full p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl font-bold text-[#132E27] mb-2">
            Welcome Back! <span className="text-[#C59B4E]">🌸</span>
          </h1>
          <p className="text-gray-600 text-sm">Sign in to your Vaishi account</p>
        </div>

        <div className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-[#E0D4BB] rounded-xl focus:outline-none focus:border-[#C59B4E] transition-all bg-[#FAF5ED] text-[#132E27] text-sm"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-[#E0D4BB] rounded-xl focus:outline-none focus:border-[#C59B4E] transition-all bg-[#FAF5ED] text-[#132E27] text-sm"
            />
          </div>

          <motion.button
            onClick={handleEmailLogin}
            disabled={loading}
            className="w-full bg-[#16342E] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#102722] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            whileTap={{ scale: 0.98 }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </motion.button>

          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-[#E8DFC8]"></div>
            <span className="px-4 text-gray-400 text-xs font-semibold">OR</span>
            <div className="flex-1 border-t border-[#E8DFC8]"></div>
          </div>

          <motion.button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full border border-[#E8DFC8] text-[#132E27] py-3 rounded-xl font-semibold text-sm hover:bg-[#FAF5ED] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            whileTap={{ scale: 0.98 }}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </motion.button>

          {error && (
            <motion.div
              className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {error}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
