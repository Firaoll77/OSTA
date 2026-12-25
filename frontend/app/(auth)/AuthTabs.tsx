"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import GoogleSignInButton from "@/components/GoogleSignInButton";

const fieldShake = { x: [0, -8, 8, -6, 6, -3, 3, 0] };
const fieldShakeTransition = { duration: 0.35 };

function EyeToggleIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.7a2 2 0 002.8 2.8M9.9 5.2A9.8 9.8 0 0112 5c5 0 9 4.5 9 7 0 .9-.5 2.1-1.5 3.3M6.2 6.3C4.2 7.7 3 9.7 3 12c0 2.5 4 7 9 7 1.4 0 2.8-.3 4-.9" />
    </svg>
  ) : (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.6-7 9.5-7 9.5 7 9.5 7-3.6 7-9.5 7-9.5-7-9.5-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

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

type AuthTabsProps = {
  initialTab?: Tab;
  showRegister?: boolean;
};

export default function AuthTabs({ initialTab = "login", showRegister = true }: AuthTabsProps) {
  const [tab, setTab] = useState<Tab>(showRegister ? initialTab : "login");
  const activeTab = showRegister ? tab : "login";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Toaster position="top-center" reverseOrder={false} />
      <div className={`mx-auto ${activeTab === "login" ? "max-w-md" : "max-w-2xl"}`}>
        {showRegister && (
          <>
            {/* Tab Navigation */}
            <div className="mb-6 flex items-center justify-center">
              <div className="rounded-lg border border-border bg-card p-1">
                <div className="flex gap-1">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
                      tab === "login"
                        ? "bg-background text-foreground border border-border shadow-sm"
                        : "text-muted-foreground border border-transparent hover:text-foreground"
                    }`}
                    onClick={() => setTab("login")}
                    aria-pressed={tab === "login"}
                  >
                    Sign in
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
                      tab === "register"
                        ? "bg-background text-foreground border border-border shadow-sm"
                        : "text-muted-foreground border border-transparent hover:text-foreground"
                    }`}
                    onClick={() => setTab("register")}
                    aria-pressed={tab === "register"}
                  >
                    Create account
                  </motion.button>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence mode="wait">
            {activeTab === "login" ? (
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
  const [showPassword, setShowPassword] = useState(false);
  const shake = useAnimation();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    defaultValues: { email: presetEmail, password: presetPassword, remember: false },
    mode: "onSubmit",
    reValidateMode: "onChange",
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

  const onInvalid = () => {
    shake.start({ x: [0, -8, 8, -6, 6, -3, 3, 0], transition: { duration: 0.35 } });
  };

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-lg border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 transition-colors placeholder:text-muted-foreground ${
      hasError ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-border focus:border-primary focus:ring-primary/20"
    }`;

  return (
    <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-medium tracking-tight text-foreground">Sign in</h2>
        <p className="text-muted-foreground text-sm mt-1">Use your account to continue</p>
      </div>

      <motion.form onSubmit={handleSubmit(onSubmit, onInvalid)} animate={shake} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5 text-foreground">Email</label>
          <input
            type="email"
            className={inputClass(!!errors.email)}
            placeholder="name@example.com"
            aria-invalid={!!errors.email}
            {...register("email", {
              required: "Email is required",
              pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Enter a valid email" }
            })}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-foreground">Password</label>
            <button type="button" onClick={() => setShowForgotPassword(true)} className="text-muted-foreground hover:text-foreground underline underline-offset-4 decoration-border font-medium text-xs transition-colors">
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className={`${inputClass(!!errors.password)} pr-12`}
              placeholder="Password"
              aria-invalid={!!errors.password}
              {...register("password", { required: "Password is required" })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-2 flex items-center rounded px-2 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <EyeToggleIcon visible={showPassword} />
            </button>
          </div>
          {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password.message}</p>}
        </div>

        <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer w-fit">
          <input type="checkbox" className="h-4 w-4 rounded border-border text-primary focus:ring-primary/30" {...register("remember")} />
          Remember me
        </label>

        <button
          type="submit"
          className="w-full rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:scale-[0.99] transition-colors"
        >
          Sign in
        </button>
      </motion.form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        <span className="text-xs text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>

      <div>
        <GoogleSignInButton mode="signin" />
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && <ForgotPasswordModal onClose={() => setShowForgotPassword(false)} />}
    </div>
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
      className="fixed inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 mobile-sheet-backdrop"
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-xl mobile-sheet overflow-y-auto"
      >
        <div className="flex justify-center pb-3 md:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-border" />
        </div>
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
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#58B884]/15 border border-[#58B884]/35 flex items-center justify-center"
            >
              <svg className="w-8 h-8 text-[#58B884]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </motion.div>
            <p className="text-muted-foreground mb-4">
              If an account with that email exists, we've sent password reset instructions to your email address.
            </p>
            <button
              onClick={onClose}
              className="w-full bg-primary hover:bg-primary-hover text-primary-foreground py-2.5 px-4 rounded-lg text-sm font-medium transition-colors"
            >
              Close
            </button>
          </motion.div>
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
  const shake = useAnimation();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegisterForm>({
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
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const password = watch("password") || "";
  const agreed = watch("agree");
  const selectedUniversity = watch("university");

  const rules = [
    { ok: password.length >= 8, label: "8+" },
    { ok: /[A-Z]/.test(password), label: "A" },
    { ok: /[a-z]/.test(password), label: "a" },
    { ok: /\d/.test(password), label: "0-9" },
    { ok: /[!@#$%^&*(),.?":{}|<>]/.test(password), label: "!" },
  ];
  const strength = rules.filter((r) => r.ok).length;
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong", "Strong"][strength];

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-lg border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 transition-colors placeholder:text-muted-foreground ${
      hasError ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-border focus:border-primary focus:ring-primary/20"
    }`;

  const onInvalid = () => {
    shake.start({ x: [0, -8, 8, -6, 6, -3, 3, 0], transition: { duration: 0.35 } });
  };

  const onSubmit = async (data: RegisterForm) => {
    if (!data.agree) return;
    const universityName = data.university === "other" ? (data.universityOther || "").trim() : data.university;
    if (data.university === "other" && !universityName) return;
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const payload: any = {
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        department: (data.department || '').trim(),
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
      toast.success('Account created. Redirecting...');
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
    <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-medium tracking-tight text-foreground">Create account</h2>
        <p className="text-muted-foreground text-sm mt-1">Register to start your internship application</p>
      </div>

      <motion.form onSubmit={handleSubmit(onSubmit, onInvalid)} animate={shake} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1.5 text-foreground">Full name</label>
          <input
            type="text"
            className={inputClass(!!errors.name)}
            placeholder="Full name"
            aria-invalid={!!errors.name}
            {...register("name", { required: "Full name is required" })}
          />
          {errors.name && <p className="mt-1.5 text-xs text-red-500">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-foreground">Email</label>
          <input
            type="email"
            className={inputClass(!!errors.email)}
            placeholder="name@example.com"
            aria-invalid={!!errors.email}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Enter a valid email"
              }
            })}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
          <p className="mt-1 text-xs text-muted-foreground">Use your institutional email.</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-foreground">Phone number</label>
          <input
            type="tel"
            className={inputClass(!!errors.phone)}
            placeholder="0912345678"
            aria-invalid={!!errors.phone}
            {...register("phone", {
              required: "Phone number is required",
              pattern: {
                value: /^(\+251|0)[79]\d{8}$/,
                message: "Enter a valid Ethiopian phone number"
              }
            })}
          />
          {errors.phone && <p className="mt-1.5 text-xs text-red-500">{errors.phone.message}</p>}
          <p className="mt-1 text-xs text-muted-foreground">e.g. 0912345678 or +251912345678</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-foreground">University</label>
          <select
            className={inputClass(!!errors.university)}
            aria-invalid={!!errors.university}
            {...register("university", { required: "Select a university" })}
          >
            <option value="">Select university</option>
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
          {selectedUniversity === "other" && (
            <div className="mt-3">
              <label className="block text-sm font-medium mb-1.5 text-foreground">University name</label>
              <input
                type="text"
                className={inputClass(!!errors.universityOther)}
                placeholder="Your university name"
                aria-invalid={!!errors.universityOther}
                {...register("universityOther", {
                  validate: (v) => (selectedUniversity !== "other" || (v && v.trim().length >= 2)) || "Enter your university name",
                })}
              />
              {errors.universityOther && <p className="mt-1.5 text-xs text-red-500">{errors.universityOther.message as string}</p>}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-foreground">Department</label>
          <input
            type="text"
            className={inputClass(!!errors.department)}
            placeholder="e.g. Computer Science"
            aria-invalid={!!errors.department}
            {...register("department", { required: "Department is required" })}
          />
          {errors.department && <p className="mt-1.5 text-xs text-red-500">{errors.department.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-foreground">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className={`${inputClass(!!errors.password)} pr-12`}
              placeholder="Create a password"
              aria-invalid={!!errors.password}
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Password must be at least 8 characters" },
                validate: {
                  hasUpperCase: (value) => /[A-Z]/.test(value) || "Include an uppercase letter",
                  hasLowerCase: (value) => /[a-z]/.test(value) || "Include a lowercase letter",
                  hasNumber: (value) => /\d/.test(value) || "Include a number",
                  hasSpecialChar: (value) => /[!@#$%^&*(),.?":{}|<>]/.test(value) || "Include a special character"
                }
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-2 flex items-center rounded px-2 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <EyeToggleIcon visible={showPassword} />
            </button>
          </div>
          {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password.message}</p>}
          <div className="mt-2 flex items-center gap-2">
            <div className="flex flex-1 gap-1">
              {rules.map((r, i) => (
                <span key={r.label} className={`h-1 flex-1 rounded-full transition-colors ${i < strength ? "bg-[#58B884]" : "bg-muted"}`} />
              ))}
            </div>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {strength}/5{strengthLabel ? ` · ${strengthLabel}` : ""}
            </span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-foreground">Confirm password</label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              className={`${inputClass(!!errors.confirmPassword)} pr-12`}
              placeholder="Confirm password"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword", {
                required: "Confirm your password",
                validate: (v) => v === password || "Passwords do not match"
              })}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? "Hide confirmation" : "Show confirmation"}
              className="absolute inset-y-0 right-2 flex items-center rounded px-2 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <EyeToggleIcon visible={showConfirm} />
            </button>
          </div>
          {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-500">{errors.confirmPassword.message}</p>}
        </div>

        <div className="sm:col-span-2 pt-1">
          <label className="flex items-start gap-3 text-sm cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 mt-0.5 rounded border-border text-primary focus:ring-primary/30"
              aria-invalid={!!errors.agree}
              {...register("agree", { required: "You must agree to the Terms & Conditions and Privacy Policy" })}
            />
            <span className="text-muted-foreground">
              I agree to the <Link href="/terms" className="text-foreground underline underline-offset-4 decoration-border hover:text-primary font-medium transition-colors">Terms &amp; Conditions</Link> and <Link href="/privacy" className="text-foreground underline underline-offset-4 decoration-border hover:text-primary font-medium transition-colors">Privacy Policy</Link>
            </span>
          </label>
          {errors.agree && <p className="mt-1.5 text-xs text-red-500">{errors.agree.message as string}</p>}
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={!agreed || isSubmitting}
            className="mx-auto block w-full max-w-xs rounded-lg bg-primary text-primary-foreground py-2 text-sm font-semibold hover:bg-primary-hover active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
          {!agreed && <p className="mt-2 text-xs text-muted-foreground text-center">Agree to the Terms &amp; Privacy Policy to continue.</p>}
        </div>
      </motion.form>

      <div className="mt-5">
        <GoogleSignInButton mode="signup" />
      </div>
    </div>
  );
}
