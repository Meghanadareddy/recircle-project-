import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail01Icon,
  LockKeyIcon,
  EyeIcon,
  ViewOffIcon,
  ArrowRight01Icon,
  CheckmarkCircle01Icon,
  AlertCircleIcon,
  Tick02Icon,
  Loading03Icon,
  Sun01Icon,
  Moon02Icon,
} from 'hugeicons-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { useThemeStore } from '../../store/themeStore';
import { AppLogo } from '../../components/common/AppLogo';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Checkbox } from '../../components/ui/checkbox';

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();
  const { showSuccess, showInfo } = useNotification();
  const { theme, setTheme } = useThemeStore();

  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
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
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const emailValue = watch('email');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.getModifierState('CapsLock')) {
      setCapsLockOn(true);
    } else {
      setCapsLockOn(false);
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const responseData = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      const loggedInUser = responseData.user;
      showSuccess(`Welcome back ${loggedInUser?.name || 'Partner'} 👋`);

      if (loggedInUser?.role === 'admin') {
        navigate('/admin');
      } else if (loggedInUser?.role === 'factory') {
        navigate('/factory/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      const rawMsg =
        err?.response?.data?.error?.message ||
        err?.response?.data?.detail?.message ||
        err?.response?.data?.message ||
        err?.response?.data?.detail;

      let msg = 'Invalid email address or password. Please check your credentials.';

      if (rawMsg && typeof rawMsg === 'string' && !rawMsg.toLowerCase().includes('status code')) {
        if (rawMsg.toLowerCase() === 'invalid credentials.' || rawMsg.toLowerCase() === 'invalid_credentials') {
          msg = 'Invalid email address or password. Please check your credentials.';
        } else {
          msg = rawMsg;
        }
      } else if (err?.message && !err.message.includes('status code')) {
        msg = err.message;
      }

      const isUnverified =
        msg.toLowerCase().includes('verify') ||
        msg.toLowerCase().includes('verification');

      if (isUnverified) {
        const userEmail = values.email.trim().toLowerCase();
        showInfo('Your account email is not verified yet. A verification OTP code has been sent to your email.', 'Email Verification Required');
        navigate(`/verify-email?email=${encodeURIComponent(userEmail)}`);
        return;
      }

      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-screen w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white flex flex-col xl:flex-row overflow-hidden font-sans transition-colors duration-300 relative">
      {/* 1. Desktop Left Column: Enterprise Branding (XL screens +) */}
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
        <div className="relative z-10 space-y-4">
          <div className="flex items-center space-x-3">
            <AppLogo size={40} animated showText showSubtitle={false} />
            <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono tracking-wider rounded-md">
              ENTERPRISE v2.4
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
              <span>Next-Gen Circular Infrastructure</span>
            </span>

            <h1 className="text-4xl xl:text-5xl font-black text-white tracking-tight leading-[1.15] break-words">
              Empowering Next-Gen <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-300">Circular Logistics</span>
            </h1>

            <p className="text-xs xl:text-sm text-zinc-300 leading-relaxed">
              ReCircle connects corporate waste producers directly with verified recycling plants using real-time dispatch telemetry, automated scale weigh-ins, and instant green credit payouts.
            </p>
          </motion.div>

          {/* Key Enterprise Feature Bullets */}
          <div className="space-y-2.5 pt-1">
            {[
              'Real-Time GPS Driver Tracking & Verified Scale Weigh-ins',
              'Instant Green Credit & Rewards Wallet Settlements',
              'ISO 14064 Scope 3 Carbon Avoidance ESG Reporting',
            ].map((feature, idx) => (
              <div key={idx} className="flex items-center space-x-3 text-xs text-zinc-300 font-medium">
                <div className="p-1 rounded-full bg-emerald-500/20 text-emerald-400 shrink-0">
                  <Tick02Icon size={14} />
                </div>
                <span className="break-words">{feature}</span>
              </div>
            ))}
          </div>

          {/* Live Metrics Strip */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-zinc-800/80">
            <div className="space-y-0.5">
              <div className="text-lg font-bold text-white">45.2K kg</div>
              <div className="text-[10px] font-medium text-zinc-400">Recyclables Processed</div>
            </div>
            <div className="space-y-0.5">
              <div className="text-lg font-bold text-white">112.4 Tons</div>
              <div className="text-[10px] font-medium text-zinc-400">CO₂ Avoided</div>
            </div>
            <div className="space-y-0.5">
              <div className="text-lg font-bold text-white">99.9%</div>
              <div className="text-[10px] font-medium text-zinc-400">Telemetry Uptime</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Right Column / Center: Fixed Centered Authentication Card */}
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
          className="relative z-10 w-full max-w-[420px] bg-white dark:bg-zinc-900 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-md p-6 shadow-xl space-y-5 text-zinc-900 dark:text-white mx-auto my-auto"
        >
          {/* Card Header */}
          <div className="space-y-3 text-center">
            <div className="flex justify-center">
              <AppLogo size={42} animated showText={false} />
            </div>

            <div className="space-y-1">
              <Badge variant="outline" className="text-[10px] font-mono tracking-wider border-zinc-300 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400 rounded-md">
                Enterprise Recycling Platform
              </Badge>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
                Welcome Back
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
                Sign in to manage your recycling activities and green rewards.
              </p>
            </div>
          </div>

          {/* Alert Error Component */}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="animate-shake p-3 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 text-xs space-y-2"
            >
              <div className="flex items-start space-x-2.5">
                <AlertCircleIcon size={16} className="shrink-0 mt-0.5" />
                <div className="flex-1 font-medium text-left">{errorMessage}</div>
              </div>
              {emailValue && (
                <div className="pt-2 border-t border-red-200/60 dark:border-red-900/40 flex items-center justify-between text-[11px] gap-2 flex-wrap">
                  <Link
                    to="/register"
                    className="text-zinc-600 dark:text-zinc-300 hover:underline font-semibold flex items-center space-x-1"
                  >
                    <span>Create Account</span>
                  </Link>
                  <Link
                    to={`/verify-email?email=${encodeURIComponent(emailValue.trim().toLowerCase())}`}
                    className="text-emerald-600 dark:text-emerald-400 hover:underline font-bold flex items-center space-x-1"
                  >
                    <span>Verify Email OTP</span>
                    <ArrowRight01Icon size={12} />
                  </Link>
                </div>
              )}
            </motion.div>
          )}

          {/* Form Controls */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1 text-left">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
                <span>Email Address</span>
                {emailValue && !errors.email && (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 font-mono">
                    <CheckmarkCircle01Icon size={12} />
                    <span>Valid</span>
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
                  className={`w-full pl-9 pr-3 py-2 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border transition-all focus:outline-none focus:ring-2 ${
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

            {/* Password Field */}
            <div className="space-y-1 text-left">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Password
                </label>

                {capsLockOn && (
                  <span className="text-[10px] font-bold text-amber-500">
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
                  onKeyUp={handleKeyDown}
                  {...register('password')}
                  className={`w-full pl-9 pr-9 py-2 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border transition-all focus:outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-red-500 focus:ring-red-500/20'
                      : 'border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:ring-emerald-500/20'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <ViewOffIcon size={16} /> : <EyeIcon size={16} />}
                </button>
              </div>

              {errors.password && (
                <p className="text-[11px] text-red-500 font-medium flex items-center space-x-1">
                  <AlertCircleIcon size={12} />
                  <span>{errors.password.message}</span>
                </p>
              )}
            </div>

            {/* Remember Me & Forgot Password Row */}
            <div className="flex items-center justify-between pt-0.5 text-xs">
              <label className="flex items-center space-x-2 cursor-pointer select-none">
                <Checkbox
                  id="rememberMe"
                  disabled={isSubmitting}
                  onCheckedChange={(checked) => setValue('rememberMe', Boolean(checked))}
                />
                <span className="text-zinc-600 dark:text-zinc-400 font-medium text-[11px]">
                  Remember Me
                </span>
              </label>

              <Link
                to="/forgot-password"
                className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline transition-all"
              >
                Forgot Password?
              </Link>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md hover:shadow-emerald-500/20 transition-all duration-300 cursor-pointer"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center space-x-2">
                  <Loading03Icon size={16} className="animate-spin" />
                  <span>Signing In...</span>
                </span>
              ) : (
                <span className="flex items-center justify-center space-x-2">
                  <span>Sign In</span>
                  <ArrowRight01Icon size={16} />
                </span>
              )}
            </Button>
          </form>

          {/* Secondary Actions Divider */}
          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
            <span className="absolute bg-white dark:bg-zinc-900 px-3 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
              OR
            </span>
          </div>

          {/* Secondary Action: Create Account */}
          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => navigate('/register')}
              disabled={isSubmitting}
              className="w-full py-2 rounded-md border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Create New Enterprise Account
            </Button>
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

export default Login;
