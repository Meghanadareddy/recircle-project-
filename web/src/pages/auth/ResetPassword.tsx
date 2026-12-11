import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  LockKeyIcon,
  ViewIcon,
  ViewOffIcon,
  CheckmarkCircle01Icon,
  AlertCircleIcon,
  ArrowRight01Icon,
  Loading03Icon,
  Sun01Icon,
  Moon02Icon,
  ShieldKeyIcon,
  Tick02Icon,
} from 'hugeicons-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { useThemeStore } from '../../store/themeStore';
import { AppLogo } from '../../components/common/AppLogo';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Extract email & otp params from URL
  const emailParam = searchParams.get('email') || '';
  const otpParam = searchParams.get('otp') || searchParams.get('token') || '';

  const { resetPassword, isAuthenticated, user } = useAuth();
  const { showSuccess } = useNotification();
  const { theme, setTheme } = useThemeStore();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessUpdated, setIsSuccessUpdated] = useState(false);

  // Access Control: Redirect if email or otp params are missing
  useEffect(() => {
    if (!emailParam || !otpParam) {
      navigate('/forgot-password', { replace: true });
    }
  }, [emailParam, otpParam, navigate]);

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
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPasswordValue = watch('newPassword') || '';
  const confirmPasswordValue = watch('confirmPassword') || '';

  // Password Checklist Requirements
  const requirements = [
    { label: 'At least 8 characters', met: newPasswordValue.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(newPasswordValue) },
    { label: 'One lowercase letter', met: /[a-z]/.test(newPasswordValue) },
    { label: 'One number', met: /[0-9]/.test(newPasswordValue) },
    { label: 'One special character', met: /[^A-Za-z0-9]/.test(newPasswordValue) },
  ];

  const metCount = requirements.filter((r) => r.met).length;

  // Password Strength Score & Label
  const getStrengthLabel = () => {
    if (metCount <= 2) return { label: 'Weak', color: 'bg-red-500', textColor: 'text-red-500', width: 'w-1/4' };
    if (metCount === 3) return { label: 'Fair', color: 'bg-amber-500', textColor: 'text-amber-500', width: 'w-2/4' };
    if (metCount === 4) return { label: 'Strong', color: 'bg-teal-500', textColor: 'text-teal-500', width: 'w-3/4' };
    return { label: 'Excellent', color: 'bg-emerald-500', textColor: 'text-emerald-500', width: 'w-full' };
  };

  const strength = getStrengthLabel();

  // Caps Lock Key Detection
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setIsCapsLockOn(e.getModifierState('CapsLock'));
  };

  // Form Submit Handler
  const onSubmit = async (values: ResetPasswordFormValues) => {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await resetPassword({
        email: emailParam.trim().toLowerCase(),
        otp: otpParam.trim(),
        new_password: values.newPassword,
      });

      setIsSuccessUpdated(true);
      showSuccess('Password updated successfully! You can now sign in.');

      // Automatic Redirect to Login after 3 seconds
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 3000);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to reset password. Verification session may have expired.';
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
              ACCOUNT SECURITY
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
              <span>Final Recovery Step</span>
            </span>

            <h1 className="text-4xl xl:text-5xl font-black text-white tracking-tight leading-[1.15] break-words">
              Create Your New <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-300">Secure Password</span>
            </h1>

            <p className="text-xs xl:text-sm text-zinc-300 leading-relaxed">
              Your identity has been verified successfully. Establish a strong password to protect your waste management credentials and green reward wallet.
            </p>
          </motion.div>

          {/* Key Security Bullets */}
          <div className="space-y-2.5 pt-1">
            {[
              'Bcrypt 12-Round Password Hash Security Standard',
              'Automatic Single-Session Invalidation & Token Revocation',
              'Real-Time Entropy & Strength Check Validation',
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
            <span>Encrypted with AES-256 HMAC & Argon2 Policy</span>
          </div>
        </div>
      </div>

      {/* 2. Right Column / Center: Perfectly Centered Fixed Reset Password Card */}
      <div className="w-full xl:w-1/2 h-screen flex flex-col items-center justify-center p-4 sm:p-6 relative bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
        {/* Background Ambient Grid & Glow Overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-emerald-500/15 via-teal-500/10 to-transparent blur-3xl rounded-full" />
          <div className="absolute inset-0 bg-grid-pattern-light dark:bg-grid-pattern-dark opacity-10 dark:opacity-20" />
        </div>

        {/* Form Card Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative z-10 w-full max-w-[480px] bg-white dark:bg-zinc-900 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-md p-6 shadow-xl space-y-5 text-zinc-900 dark:text-white mx-auto my-auto"
        >
          {/* Card Header */}
          <div className="space-y-3 text-center">
            <div className="flex justify-center">
              <AppLogo size={42} animated showText={false} />
            </div>

            {/* Stepper Progress Bar */}
            <div className="pt-1">
              <div className="flex items-center justify-between relative px-6">
                <div className="absolute top-1/2 left-10 right-10 h-0.5 bg-emerald-500 -translate-y-1/2 z-0" />
                
                {/* Step 1: Email (Completed) */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-emerald-500 text-white shadow-xs">
                    <Tick02Icon size={14} />
                  </div>
                  <span className="text-[10px] font-medium mt-1 font-mono text-zinc-500 dark:text-zinc-400">
                    Email
                  </span>
                </div>

                {/* Step 2: OTP (Completed) */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-emerald-500 text-white shadow-xs">
                    <Tick02Icon size={14} />
                  </div>
                  <span className="text-[10px] font-medium mt-1 font-mono text-zinc-500 dark:text-zinc-400">
                    Verified
                  </span>
                </div>

                {/* Step 3: Reset (Active) */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-emerald-600 text-white ring-4 ring-emerald-500/20 shadow-md scale-110">
                    3
                  </div>
                  <span className="text-[10px] font-bold mt-1 font-mono text-emerald-600 dark:text-emerald-400">
                    Reset
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <Badge variant="outline" className="text-[10px] font-mono tracking-wider border-zinc-300 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400 rounded-md">
                Account Security
              </Badge>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
                Create a New Password
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
                Your identity has been verified successfully for{' '}
                <span className="font-bold text-zinc-900 dark:text-white underline decoration-emerald-500">
                  {emailParam}
                </span>
                . Create a strong password to secure your account.
              </p>
            </div>
          </div>

          {/* Success Banner State */}
          {isSuccessUpdated ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-6 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4"
            >
              <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md animate-bounce">
                <CheckmarkCircle01Icon size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  Password Updated Successfully
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Your password has been changed successfully. Redirecting you to the sign-in page...
                </p>
              </div>

              <Link to="/login" className="block pt-2">
                <Button
                  type="button"
                  className="w-full py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
                >
                  Continue to Sign In
                </Button>
              </Link>
            </motion.div>
          ) : (
            <>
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
                {/* New Password Input */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    <label>New Password</label>
                    {isCapsLockOn && (
                      <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider animate-pulse font-mono">
                        Caps Lock ON
                      </span>
                    )}
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                      <LockKeyIcon size={16} />
                    </div>

                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      disabled={isSubmitting}
                      onKeyDown={handleKeyDown}
                      {...register('newPassword')}
                      className={`w-full pl-9 pr-10 py-2 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border transition-all focus:outline-none focus:ring-2 ${
                        errors.newPassword
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:ring-emerald-500/20'
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      {showPassword ? <ViewOffIcon size={16} /> : <ViewIcon size={16} />}
                    </button>
                  </div>

                  {errors.newPassword && (
                    <p className="text-[11px] text-red-500 font-medium flex items-center space-x-1">
                      <AlertCircleIcon size={12} />
                      <span>{errors.newPassword.message}</span>
                    </p>
                  )}

                  {/* Dynamic Strength Bar Indicator */}
                  {newPasswordValue && (
                    <div className="pt-1.5 space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-zinc-500 dark:text-zinc-400">Password Strength:</span>
                        <span className={`font-bold ${strength.textColor}`}>{strength.label}</span>
                      </div>
                      <div className="h-1.5 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div className={`h-full ${strength.color} ${strength.width} transition-all duration-300`} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password Input */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    <label>Confirm New Password</label>
                    {confirmPasswordValue && newPasswordValue === confirmPasswordValue && (
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 font-mono">
                        <CheckmarkCircle01Icon size={12} />
                        <span>Matched</span>
                      </span>
                    )}
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                      <LockKeyIcon size={16} />
                    </div>

                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      disabled={isSubmitting}
                      {...register('confirmPassword')}
                      className={`w-full pl-9 pr-10 py-2 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border transition-all focus:outline-none focus:ring-2 ${
                        errors.confirmPassword
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:ring-emerald-500/20'
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      {showConfirmPassword ? <ViewOffIcon size={16} /> : <ViewIcon size={16} />}
                    </button>
                  </div>

                  {errors.confirmPassword && (
                    <p className="text-[11px] text-red-500 font-medium flex items-center space-x-1">
                      <AlertCircleIcon size={12} />
                      <span>{errors.confirmPassword.message}</span>
                    </p>
                  )}
                </div>

                {/* Password Checklist Card */}
                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-1.5 text-[10px]">
                  {requirements.map((req, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center space-x-2 transition-colors ${
                        req.met ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] ${
                        req.met ? 'bg-emerald-500 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'
                      }`}>
                        ✓
                      </div>
                      <span>{req.label}</span>
                    </div>
                  ))}
                </div>

                {/* Primary Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting || metCount < 5 || newPasswordValue !== confirmPasswordValue}
                  className="w-full py-2.5 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md hover:shadow-emerald-500/20 transition-all duration-300 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center space-x-2">
                      <Loading03Icon size={16} className="animate-spin" />
                      <span>Updating Password...</span>
                    </span>
                  ) : (
                    <span className="flex items-center justify-center space-x-2">
                      <span>Update Password</span>
                      <ArrowRight01Icon size={16} />
                    </span>
                  )}
                </Button>
              </form>

              {/* Security Information Footnote */}
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1 text-[10px] text-zinc-500 dark:text-zinc-400 text-left">
                <div className="flex items-center space-x-1.5">
                  <ShieldKeyIcon size={12} className="text-emerald-500 shrink-0" />
                  <span>Your password update is secured using AES-256 HMAC encryption.</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <LockKeyIcon size={12} className="text-emerald-500 shrink-0" />
                  <span>Never share your login credentials with anyone.</span>
                </div>
              </div>
            </>
          )}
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

export default ResetPassword;
