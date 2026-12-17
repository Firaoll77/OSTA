"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import GoogleSignInButton from "@/components/GoogleSignInButton";

type Tab = "login" | "register";

type LoginForm = {
  email: string;
  password: string;
  remember: boolean;
};

type RegisterForm = {
  name: string;
  email: string;
  phone: string;
  university: string;
  universityOther?: string;
  department: string;
  password: string;
  confirmPassword: string;
  agree: boolean;
};

export default function AuthTabs({ initialTab = "login" }: { initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="mx-auto max-w-3xl">
        {/* Tab Navigation */}
        <div className="mb-8 flex items-center justify-center">
          <div className="rounded-lg border border-border bg-card p-1">
            <div className="flex gap-1">
              <motion.button
                whileTap={{ scale: 0.98 }}
                className={`px-6 py-2.5 rounded text-sm font-medium transition-colors ${
                  tab === "login"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
                onClick={() => setTab("login")}
                aria-pressed={tab === "login"}
              >
                Login
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.98 }}
                className={`px-6 py-2.5 rounded text-sm font-medium transition-colors ${
                  tab === "register"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
                onClick={() => setTab("register")}
                aria-pressed={tab === "register"}
              >
                Register
              </motion.button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence mode="wait">
            {tab === "login" ? (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <LoginCard />
              </motion.div>
            ) : (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <RegisterCard />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function LoginCard() {
  const search = useSearchParams();
  const presetEmail = search.get("email") || "";
  const presetPassword = search.get("password") || "";
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<LoginForm>({
    defaultValues: { email: presetEmail, password: presetPassword, remember: false },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email, password: data.password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Login failed');
      localStorage.setItem('token', json.token);
      localStorage.setItem('user', JSON.stringify(json.user));
      const role = json.user?.role;
      if (role === 'student') {
        window.location.href = '/dashboard';
      } else if (role === 'admin' || role === 'osta') {
        window.location.href = '/admin';
      } else {
        // Unknown role, redirect to home
        window.location.href = '/';
      }
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-xl border border-border bg-card p-8 shadow-sm"
    >
      <div className="text-center mb-6">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
          <i className="fi fi-rr-sign-in-alt text-xl text-primary" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Sign in</h2>
        <p className="text-muted-foreground text-sm mt-1">Welcome back. Enter your credentials below.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1.5 text-foreground">Email address</label>
          <input
            type="email"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder:text-muted-foreground"
            placeholder="you@university.edu"
            {...register("email", {
              required: "Email is required",
              pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Enter a valid email" }
            })}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-foreground">Password</label>
          <input
            type="password"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder:text-muted-foreground"
            placeholder="Your password"
            {...register("password", { required: "Password is required" })}
          />
          {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password.message}</p>}
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
            <input type="checkbox" className="h-4 w-4 rounded border-border text-primary focus:ring-primary/30" {...register("remember")} />
            Remember me
          </label>
          <button type="button" onClick={() => setShowForgotPassword(true)} className="text-primary hover:underline font-medium text-sm">
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:bg-primary-hover active:scale-[0.98] transition-all"
        >
          Sign in
        </button>
      </form>

      <div className="mt-5">
        <GoogleSignInButton mode="signin" />
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && <ForgotPasswordModal onClose={() => setShowForgotPassword(false)} />}
    </motion.div>
  );
}

function ForgotPasswordModal({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return toast.error("Please enter your email address");

    setIsSubmitting(true);
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${API}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      
      if (!res.ok) throw new Error(json.error || 'Failed to send reset email');
      
      setIsSuccess(true);
      toast.success('Password reset instructions sent to your email');
      
      // For development, show the reset token in console
      if (json.resetToken) {
        console.log('Reset token for development:', json.resetToken);
        toast.success(`Development mode - Reset token: ${json.resetToken.substring(0, 8)}...`);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to send reset email');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-xl"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-foreground">
            {isSuccess ? 'Check Your Email' : 'Reset Password'}
          </h3>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-2xl"
          >
            ×
          </button>
        </div>

        {isSuccess ? (
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#58B884]/15 flex items-center justify-center">
              <svg className="w-8 h-8 text-[#58B884]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-muted-foreground mb-4">
              If an account with that email exists, we've sent password reset instructions to your email address.
            </p>
            <button
              onClick={onClose}
              className="w-full bg-primary hover:bg-primary-hover text-primary-foreground py-2.5 px-4 rounded-lg text-sm font-medium transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p className="text-muted-foreground text-sm mb-4">
              Enter your email address and we'll send you instructions to reset your password.
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1.5 text-foreground">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder:text-muted-foreground"
                placeholder="Enter your email address"
                required
              />
            </div>

            <div className="flex gap-3">
              <motion.button
                type="button"
                onClick={onClose}
                className="flex-1 border border-border text-foreground py-2 px-4 rounded-lg hover:bg-muted transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-primary hover:bg-primary-hover disabled:opacity-60 text-primary-foreground py-2.5 px-4 rounded-lg text-sm font-medium transition-colors"
                whileTap={{ scale: 0.98 }}
              >
                {isSubmitting ? 'Sending…' : 'Send reset link'}
              </motion.button>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}

function RegisterCard() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      university: "",
      universityOther: "",
      department: "",
      password: "",
      confirmPassword: "",
      agree: false,
    },
  });

  const password = watch("password");

  const onSubmit = async (data: RegisterForm) => {
    if (!data.agree) return toast.error("You must agree to the Terms & Conditions");
    if (data.password !== data.confirmPassword) return toast.error("Passwords do not match");
    const universityName = data.university === "other" ? (data.universityOther || "").trim() : data.university;
    if (data.university === "other" && !universityName) return toast.error("Please enter your university name.");
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const payload: any = {
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        role: 'student',
        universityName: universityName, // Send university name instead of ID
      };
      const res = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Registration failed');
      toast.success('Registration successful! Redirecting to dashboard...');
      localStorage.setItem('token', json.token);
      localStorage.setItem('user', JSON.stringify(json.user));
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1000);
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-xl border border-border bg-card p-8 shadow-sm"
    >
      <div className="text-center mb-6">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
          <i className="fi fi-rr-user-add text-xl text-primary" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Create account</h2>
        <p className="text-muted-foreground text-sm mt-1">Register to start your internship application.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="sm:col-span-2"
        >
          <label className="block text-sm font-medium mb-1.5 text-foreground">Full Name</label>
          <input
            type="text"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder:text-muted-foreground"
            placeholder="Enter your full name"
            {...register("name", { required: "Full name is required" })}
          />
          {errors.name && <p className="mt-1.5 text-xs text-red-500">{errors.name.message}</p>}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <label className="block text-sm font-medium mb-1.5 text-foreground">Email Address</label>
          <input
            type="email"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder:text-muted-foreground"
            placeholder="Enter your email address"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Please enter a valid email address"
              }
            })}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
          <p className="mt-1 text-xs text-muted-foreground">Please use your institutional email address</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <label className="block text-sm font-medium mb-1.5 text-foreground">Phone Number</label>
          <input
            type="tel"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder:text-muted-foreground"
            placeholder="Enter your phone number (e.g., +251912345678 or +251712345678)"
            {...register("phone", {
              required: "Phone number is required",
              pattern: {
                value: /^(\+251|0)[79]\d{8}$/,
                message: "Please enter a valid Ethiopian phone number"
              }
            })}
          />
          {errors.phone && <p className="mt-1.5 text-xs text-red-500">{errors.phone.message}</p>}
          <p className="mt-1 text-xs text-muted-foreground">Format: +251912345678, 0912345678, +251712345678, or 0712345678</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <label className="block text-sm font-medium mb-1.5 text-foreground">University</label>
          <select className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors" {...register("university", { required: "Select a university" })}>
            <option value="">Select Your University</option>
            <option value="Adama University">Adama University</option>
            <option value="Addis Ababa University">Addis Ababa University</option>
            <option value="Addis Ababa Science and Technology University">Addis Ababa Science and Technology University</option>
            <option value="Adigrat University">Adigrat University</option>
            <option value="Aksum University">Aksum University</option>
            <option value="Ambo University College">Ambo University College</option>
            <option value="Arba Minch University">Arba Minch University</option>
            <option value="Asosa University">Asosa University</option>
            <option value="Bahir Dar University">Bahir Dar University</option>
            <option value="Bule Hora University">Bule Hora University</option>
            <option value="Debre Birhan University">Debre Birhan University</option>
            <option value="Debre Markos University">Debre Markos University</option>
            <option value="Debre Tabor University">Debre Tabor University</option>
            <option value="Dilla University">Dilla University</option>
            <option value="Dire Dawa University">Dire Dawa University</option>
            <option value="Gonder University">Gonder University</option>
            <option value="Haramaya University">Haramaya University</option>
            <option value="Hawassa (Debub) University">Hawassa (Debub) University</option>
            <option value="Jijiga University">Jijiga University</option>
            <option value="Jimma University">Jimma University</option>
            <option value="Mada Walabu University">Mada Walabu University</option>
            <option value="Metu University">Metu University</option>
            <option value="Mizan Tepi University">Mizan Tepi University</option>
            <option value="Semera University">Semera University</option>
            <option value="Wachamo University">Wachamo University</option>
            <option value="Welkite University">Welkite University</option>
            <option value="Wolaita Sodo University">Wolaita Sodo University</option>
            <option value="Woldiya University">Woldiya University</option>
            <option value="Wollega University">Wollega University</option>
            <option value="Wollo University">Wollo University</option>
            <option value="other">Other (type below)</option>
          </select>
          {errors.university && <p className="mt-1.5 text-xs text-red-500">{errors.university.message}</p>}
          {watch("university") === "other" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3"
            >
              <label className="block text-sm font-medium mb-1.5 text-foreground">University Name (Other)</label>
              <input
                type="text"
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder-gray-400"
                placeholder="Enter your university name"
                {...register("universityOther", {
                  validate: (v) => (watch("university") !== "other" || (v && v.trim().length >= 2)) || "Enter your university name",
                })}
              />
              {errors.universityOther && <p className="mt-1.5 text-xs text-red-500">{errors.universityOther.message as string}</p>}
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <label className="block text-sm font-medium mb-1.5 text-foreground">Department</label>
          <input
            type="text"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder:text-muted-foreground"
            placeholder="e.g. Computer Science, Engineering"
            {...register("department", { required: "Department is required" })}
          />
          {errors.department && <p className="mt-1.5 text-xs text-red-500">{errors.department.message}</p>}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <label className="block text-sm font-medium mb-1.5 text-foreground">Password</label>
          <input
            type="password"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder:text-muted-foreground"
            placeholder="Create a strong password"
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters"
              },
              validate: {
                hasUpperCase: (value) => /[A-Z]/.test(value) || "Password must contain at least one uppercase letter",
                hasLowerCase: (value) => /[a-z]/.test(value) || "Password must contain at least one lowercase letter",
                hasNumber: (value) => /\d/.test(value) || "Password must contain at least one number",
                hasSpecialChar: (value) => /[!@#$%^&*(),.?":{}|<>]/.test(value) || "Password must contain at least one special character"
              }
            })}
          />
          {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password.message}</p>}
          <div className="mt-2 text-xs text-gray-500 space-y-1">
            <p>Password must contain:</p>
            <ul className="ml-4 space-y-0.5">
              <li className={`flex items-center gap-1 ${watch("password") && watch("password").length >= 8 ? 'text-green-600' : 'text-gray-400'}`}>
                {watch("password") && watch("password").length >= 8 ? (
                  <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                ) : (
                  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" /></svg>
                )}
                At least 8 characters
              </li>
              <li className={`flex items-center gap-1 ${watch("password") && /[A-Z]/.test(watch("password")) ? 'text-green-600' : 'text-gray-400'}`}>
                {watch("password") && /[A-Z]/.test(watch("password")) ? (
                  <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                ) : (
                  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" /></svg>
                )}
                One uppercase letter
              </li>
              <li className={`flex items-center gap-1 ${watch("password") && /[a-z]/.test(watch("password")) ? 'text-green-600' : 'text-gray-400'}`}>
                {watch("password") && /[a-z]/.test(watch("password")) ? (
                  <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                ) : (
                  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" /></svg>
                )}
                One lowercase letter
              </li>
              <li className={`flex items-center gap-1 ${watch("password") && /\d/.test(watch("password")) ? 'text-green-600' : 'text-gray-400'}`}>
                {watch("password") && /\d/.test(watch("password")) ? (
                  <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                ) : (
                  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" /></svg>
                )}
                One number
              </li>
              <li className={`flex items-center gap-1 ${watch("password") && /[!@#$%^&*(),.?":{}|<>]/.test(watch("password")) ? 'text-green-600' : 'text-gray-400'}`}>
                {watch("password") && /[!@#$%^&*(),.?":{}|<>]/.test(watch("password")) ? (
                  <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                ) : (
                  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" /></svg>
                )}
                One special character
              </li>
            </ul>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
        >
          <label className="block text-sm font-medium mb-1.5 text-foreground">Confirm password</label>
          <input
            type="password"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors placeholder:text-muted-foreground"
            placeholder="Repeat your password"
            {...register("confirmPassword", { required: "Confirm your password", validate: (v) => v === password || "Passwords do not match" })}
          />
          {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-500">{errors.confirmPassword.message}</p>}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
          className="sm:col-span-2 flex items-start gap-3 text-sm"
        >
          <input type="checkbox" className="h-4 w-4 mt-0.5 rounded border-border text-primary focus:ring-primary/30" {...register("agree", { required: true })} />
          <span className="text-muted-foreground">
            I agree to the <Link href="/terms" className="text-primary hover:underline font-medium">Terms &amp; Conditions</Link> and <Link href="/privacy" className="text-primary hover:underline font-medium">Privacy Policy</Link>
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="sm:col-span-2"
        >
          <button
            type="submit"
            className="w-full rounded-lg bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:bg-primary-hover active:scale-[0.98] transition-all"
          >
            Create account
          </button>
        </motion.div>
      </form>

      <div className="mt-5">
        <GoogleSignInButton mode="signup" />
      </div>
    </motion.div>
  );
}
