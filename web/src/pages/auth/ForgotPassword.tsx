import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail01Icon,
  CheckmarkCircle01Icon,
  AlertCircleIcon,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  Loading03Icon,
  Sun01Icon,
  Moon02Icon,
  ShieldKeyIcon,
  LockKeyIcon,
  Tick02Icon,
} from 'hugeicons-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { useThemeStore } from '../../store/themeStore';
import { AppLogo } from '../../components/common/AppLogo';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const { forgotPassword, isAuthenticated, user } = useAuth();
  const { showSuccess } = useNotification();
  const { theme, setTheme } = useThemeStore();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect authenticated users automatically to their role dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'factory') navigate('/factory/dashboard');
      else navigate('/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const emailValue = watch('email');

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const cleanEmail = values.email.trim().toLowerCase();
      await forgotPassword({ email: cleanEmail });

      showSuccess('Verification code sent! Please check your inbox.');

      // Redirect to OTP verification page with email & purpose parameter
      navigate(`/verify-otp?email=${encodeURIComponent(cleanEmail)}&purpose=reset_password`);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to dispatch password recovery code. Please check your email and try again.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-screen w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white flex flex-col xl:flex-row overflow-hidden font-sans transition-colors duration-300 relative">
      {/* 1. Desktop Left Column: Enterprise Security Branding (XL screens +) */}
      <div className="hidden xl:flex xl:w-1/2 h-screen relative flex-col justify-between p-8 xl:p-12 border-r border-zinc-200 dark:border-zinc-800/80 bg-zinc-900 dark:bg-zinc-950 text-white select-none shrink-0 overflow-hidden">
        {/* Animated Aurora Mesh Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/40 via-zinc-950 to-teal-950/30 animate-aurora pointer-events-none" />
        <div className="absolute inset-0 bg-grid-pattern-dark opacity-15 pointer-events-none" />
        
        {/* Ambient Floating Glow Blobs */}
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.08, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 -left-24 w-[500px] h-[500px] bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"
        />

        {/* Top Branding Header */}
        <div className="relative z-10 space-y-3">
          <div className="flex items-center space-x-3">
            <AppLogo size={40} animated showText showSubtitle={false} />
            <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono tracking-wider rounded-md">
              ACCOUNT RECOVERY
            </Badge>
          </div>
        </div>

        {/* Center Value Proposition Content */}
        <div className="relative z-10 space-y-6 max-w-xl my-auto py-4 text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-3"
          >
            <span className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-widest text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Enterprise Account Recovery</span>
            </span>

            <h1 className="text-4xl xl:text-5xl font-black text-white tracking-tight leading-[1.15] break-words">
              Secure & Instant <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-300">Password Reset</span>
            </h1>

            <p className="text-xs xl:text-sm text-zinc-300 leading-relaxed">
              Regain access to your ReCircle account safely. We dispatch 256-bit encrypted single-use verification codes directly to your registered email inbox.
            </p>
          </motion.div>

          {/* Key Security Bullets */}
          <div className="space-y-2.5 pt-1">
            {[
              'Single-Use OTP Code Sent to Registered Inbox',
              'Single-Session Token Invalidation for Complete Safety',
              'Instant Resend Availability with Anti-Spam Cooldown',
            ].map((feature, idx) => (
              <div key={idx} className="flex items-center space-x-3 text-xs text-zinc-300 font-medium">
                <div className="p-1 rounded-full bg-emerald-500/20 text-emerald-400 shrink-0">
                  <Tick02Icon size={14} />
                </div>
                <span className="break-words">{feature}</span>
              </div>
            ))}
          </div>

          {/* Security Telemetry Badge */}
          <div className="pt-4 border-t border-zinc-800/80 flex items-center space-x-3 text-xs text-zinc-400">
            <ShieldKeyIcon size={20} className="text-emerald-400 shrink-0" />
            <span>Protected by Google & AES-256 HMAC Verification</span>
          </div>
        </div>
      </div>

      {/* 2. Right Column / Center: Perfectly Centered Fixed Forgot Password Card */}
      <div className="w-full xl:w-1/2 h-screen flex flex-col items-center justify-center p-4 sm:p-6 relative bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
        {/* Background Ambient Grid & Glow Overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-emerald-500/15 via-teal-500/10 to-transparent blur-3xl rounded-full" />
          <div className="absolute inset-0 bg-grid-pattern-light dark:bg-grid-pattern-dark opacity-10 dark:opacity-20" />
        </div>

        {/* Form Card Component */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative z-10 w-full max-w-[460px] bg-white dark:bg-zinc-900 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-md p-6 shadow-xl space-y-5 text-zinc-900 dark:text-white mx-auto my-auto"
        >
          {/* Card Header */}
          <div className="space-y-3 text-center">
            <div className="flex justify-center">
              <AppLogo size={42} animated showText={false} />
            </div>

            {/* Password Recovery Progress Bar */}
            <div className="pt-1">
              <div className="flex items-center justify-between relative px-6">
                <div className="absolute top-1/2 left-10 right-10 h-0.5 bg-zinc-200 dark:bg-zinc-800 -translate-y-1/2 z-0" />
                
                {/* Step 1: Email */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-emerald-600 text-white ring-4 ring-emerald-500/20 shadow-md scale-110">
                    1
                  </div>
                  <span className="text-[10px] font-bold mt-1 font-mono text-emerald-600 dark:text-emerald-400">
                    Email
                  </span>
                </div>

                {/* Step 2: OTP */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border border-zinc-300 dark:border-zinc-700">
                    2
                  </div>
                  <span className="text-[10px] font-medium mt-1 font-mono text-zinc-400">
                    Verify
                  </span>
                </div>

                {/* Step 3: Reset */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border border-zinc-300 dark:border-zinc-700">
                    3
                  </div>
                  <span className="text-[10px] font-medium mt-1 font-mono text-zinc-400">
                    Reset
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <Badge variant="outline" className="text-[10px] font-mono tracking-wider border-zinc-300 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400 rounded-md">
                Password Recovery
              </Badge>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
                Forgot Your Password?
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
                Enter your registered email address. We'll send a secure 6-digit verification code to help you reset your password.
              </p>
            </div>
          </div>

          {/* Alert Error Component */}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="animate-shake p-3 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 text-xs flex items-start space-x-2.5 text-left"
            >
              <AlertCircleIcon size={16} className="shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMessage}</div>
            </motion.div>
          )}

          {/* Form Controls */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
            {/* Email Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
                <span>Email Address</span>
                {emailValue && !errors.email && (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 font-mono">
                    <CheckmarkCircle01Icon size={12} />
                    <span>Valid Email</span>
                  </span>
                )}
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                  <Mail01Icon size={16} />
                </div>

                <input
                  type="email"
                  placeholder="name@company.com"
                  disabled={isSubmitting}
                  {...register('email')}
                  className={`w-full pl-9 pr-4 py-2 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border transition-all focus:outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-red-500 focus:ring-red-500/20'
                      : 'border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:ring-emerald-500/20'
                  }`}
                />
              </div>

              {errors.email && (
                <p className="text-[11px] text-red-500 font-medium flex items-center space-x-1">
                  <AlertCircleIcon size={12} />
                  <span>{errors.email.message}</span>
                </p>
              )}
            </div>

            {/* Security Notice Box */}
            <div className="p-3 bg-zinc-100 dark:bg-zinc-950 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1.5 text-[10px]">
              <div className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <Tick02Icon size={12} />
                <span>Secure Email Verification Dispatch</span>
              </div>
              <div className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <Tick02Icon size={12} />
                <span>Single-Use 6-Digit OTP Token</span>
              </div>
              <div className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <Tick02Icon size={12} />
                <span>Code Expires in 5 Minutes</span>
              </div>
            </div>

            {/* Primary Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md hover:shadow-emerald-500/20 transition-all duration-300 cursor-pointer"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center space-x-2">
                  <Loading03Icon size={16} className="animate-spin" />
                  <span>Sending Verification Code...</span>
                </span>
              ) : (
                <span className="flex items-center justify-center space-x-2">
                  <span>Send Verification Code</span>
                  <ArrowRight01Icon size={16} />
                </span>
              )}
            </Button>

            {/* Secondary Action: Back to Login */}
            <div className="text-center pt-1">
              <Link
                to="/login"
                className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white inline-flex items-center space-x-1 transition-colors"
              >
                <ArrowLeft01Icon size={14} />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </form>

          {/* Security Information Footnote */}
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1 text-[10px] text-zinc-500 dark:text-zinc-400 text-left">
            <div className="flex items-center space-x-1.5">
              <ShieldKeyIcon size={12} className="text-emerald-500 shrink-0" />
              <span>Password resets automatically invalidate active sessions for security.</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <LockKeyIcon size={12} className="text-emerald-500 shrink-0" />
              <span>Enterprise 256-bit encrypted authentication session.</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 3. Floating Compact Bottom-Right Theme Toggle Pill Switch */}
      <div className="fixed bottom-5 right-5 z-50">
        <div className="flex items-center space-x-0.5 p-1 rounded-full border border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md shadow-lg transition-all">
          <button
            type="button"
            onClick={() => setTheme('emerald')}
            title="Light Mode"
            className={`p-1.5 rounded-full transition-all cursor-pointer ${
              theme === 'emerald'
                ? 'bg-zinc-100 dark:bg-zinc-800 text-amber-500 font-bold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'
            }`}
          >
            <Sun01Icon size={14} />
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            title="Dark Mode"
            className={`p-1.5 rounded-full transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-zinc-800 text-emerald-400 font-bold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'
            }`}
          >
            <Moon02Icon size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
