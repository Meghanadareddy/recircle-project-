import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldKeyIcon,
  CheckmarkCircle01Icon,
  Clock01Icon,
  RefreshIcon,
  AlertCircleIcon,
  ArrowRight01Icon,
  Loading03Icon,
  Sun01Icon,
  Moon02Icon,
  Tick02Icon,
  LockKeyIcon,
} from 'hugeicons-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { useThemeStore } from '../../store/themeStore';
import { AppLogo } from '../../components/common/AppLogo';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

export const OtpVerification: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Extract email & role from URL params
  const emailParam = searchParams.get('email') || '';
  const roleParam = searchParams.get('role') || 'user';
  const purposeParam = searchParams.get('purpose') || 'register';
  const isPasswordReset = purposeParam === 'password_reset' || purposeParam === 'reset_password';

  const { verifyOtp, verifyResetOtp, resendOtp, isAuthenticated, user } = useAuth();
  const { showSuccess } = useNotification();
  const { theme, setTheme } = useThemeStore();

  // 6-digit OTP State array
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Timer States: 10-minute expiry timer (600s) & 60-second resend cooldown timer
  const [expiryTimer, setExpiryTimer] = useState<number>(600);
  const [resendCooldown, setResendCooldown] = useState<number>(60);
  const [isResending, setIsResending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccessVerified, setIsSuccessVerified] = useState(false);

  // If email parameter is missing, redirect automatically to /register
  useEffect(() => {
    if (!emailParam) {
      navigate('/register', { replace: true });
    }
  }, [emailParam, navigate]);

  // Redirect authenticated users automatically to their role dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'factory') navigate('/factory/dashboard');
      else navigate('/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  // Focus first input box on load
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  // 10-minute Expiry Countdown Timer
  useEffect(() => {
    if (expiryTimer <= 0) return;
    const interval = setInterval(() => {
      setExpiryTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [expiryTimer]);

  // 60-second Resend Cooldown Countdown Timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Format seconds to MM:SS
  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // OTP Input Change Handler
  const handleInputChange = (index: number, value: string) => {
    setErrorMessage(null);
    if (!/^\d*$/.test(value)) return; // Numbers only

    const newOtp = [...otp];
    // If multiple characters pasted
    if (value.length > 1) {
      const pastedDigits = value.slice(0, 6).split('');
      pastedDigits.forEach((char, i) => {
        if (i < 6) newOtp[i] = char;
      });
      setOtp(newOtp);

      const nextFocus = Math.min(pastedDigits.length, 5);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-advance to next input box
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Keyboard Backspace & Arrow Navigation
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Paste Event Handler
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (!/^\d+$/.test(pastedData)) return;

    const digits = pastedData.slice(0, 6).split('');
    const newOtp = [...otp];
    digits.forEach((char, i) => {
      if (i < 6) newOtp[i] = char;
    });
    setOtp(newOtp);
    const nextFocusIndex = Math.min(digits.length, 5);
    inputRefs.current[nextFocusIndex]?.focus();
  };

  // Trigger Automatic Submission when all 6 digits are typed
  const isOtpComplete = otp.every((digit) => digit !== '');
  const otpCode = otp.join('');

  const submitOtp = async (codeToSubmit: string) => {
    if (codeToSubmit.length !== 6) return;
    setErrorMessage(null);
    setIsVerifying(true);

    try {
      if (isPasswordReset) {
        await verifyResetOtp({
          email: emailParam.trim().toLowerCase(),
          otp: codeToSubmit,
        });
        setIsSuccessVerified(true);
        showSuccess('Code verified. Choose a new password.');
        navigate(
          `/reset-password?email=${encodeURIComponent(emailParam.trim().toLowerCase())}&otp=${encodeURIComponent(codeToSubmit)}`,
          { replace: true },
        );
        return;
      }

      const responseData = await verifyOtp({
        email: emailParam.trim().toLowerCase(),
        otp: codeToSubmit,
      });

      setIsSuccessVerified(true);
      showSuccess('Email Verified Successfully! Activating your account...');

      // Confetti & Redirect after short delay
      setTimeout(() => {
        if (roleParam === 'factory' || responseData.user?.role === 'factory') {
          navigate('/factory/dashboard', { replace: true });
        } else if (roleParam === 'admin' || responseData.user?.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }, 1500);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Invalid or expired verification code. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsVerifying(false);
    }
  };

  // Auto-submit when user completes the 6th digit
  useEffect(() => {
    if (isOtpComplete && !isVerifying && !isSuccessVerified) {
      submitOtp(otpCode);
    }
  }, [isOtpComplete, otpCode]);

  // Resend OTP Handler
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;

    setErrorMessage(null);
    setIsResending(true);

    try {
      await resendOtp({
        email: emailParam.trim().toLowerCase(),
        purpose: isPasswordReset ? 'reset_password' : 'register',
      });

      showSuccess(`New OTP code sent to ${emailParam}!`);
      setExpiryTimer(600); // Reset 10-minute expiry timer
      setResendCooldown(60); // Reset 60-second cooldown
      setOtp(['', '', '', '', '', '']); // Clear inputs
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to resend verification code. Please try again later.';
      setErrorMessage(msg);
    } finally {
      setIsResending(false);
    }
  };

  // Wizard Steps for top progress bar
  const STEPS_LIST = [
    { num: 1, label: 'Account' },
    { num: 2, label: 'Profile' },
    { num: 3, label: 'Security' },
    ...(roleParam === 'factory' ? [{ num: 4, label: 'Factory' }] : []),
    { num: 5, label: 'Verify' },
  ];

  return (
    <div className="h-screen w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white flex flex-col xl:flex-row overflow-hidden font-sans transition-colors duration-300 relative">
      {/* 1. Desktop Left Column: Enterprise Security Branding (XL screens +) */}
      <div className="hidden xl:flex xl:w-[42%] h-screen relative flex-col justify-between p-8 xl:p-12 border-r border-zinc-200 dark:border-zinc-800/80 bg-zinc-900 dark:bg-zinc-950 text-white select-none shrink-0 overflow-hidden">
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
              ACCOUNT VERIFICATION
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
              <span>Final Onboarding Step</span>
            </span>

            <h1 className="text-4xl font-black text-white tracking-tight leading-[1.15] break-words">
              Zero-Trust <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-300">Identity Security</span>
            </h1>

            <p className="text-xs xl:text-sm text-zinc-300 leading-relaxed">
              Verify your email address to activate your account credentials. We issue 256-bit encrypted single-use tokens to prevent unauthorized automated access.
            </p>
          </motion.div>

          {/* Key Security Bullets */}
          <div className="space-y-2.5 pt-1">
            {[
              'Instant Email OTP Dispatch — Zero Delay Delivery',
              'Single-Use Token Expiry & Automatic Anti-Replay Guard',
              'Direct Role-Based Dashboard Authorization',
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
            <span>Encrypted with AES-256 HMAC Email Validation</span>
          </div>
        </div>
      </div>

      {/* 2. Right Column / Center: Perfectly Centered Fixed OTP Verification Card */}
      <div className="w-full xl:w-[58%] h-screen flex flex-col items-center justify-center p-4 sm:p-6 relative bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
        {/* Background Ambient Grid & Glow Overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-emerald-500/15 via-teal-500/10 to-transparent blur-3xl rounded-full" />
          <div className="absolute inset-0 bg-grid-pattern-light dark:bg-grid-pattern-dark opacity-10 dark:opacity-20" />
        </div>

        {/* Verification Card Container */}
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
              <div className="flex items-center justify-between relative px-2">
                <div className="absolute top-1/2 left-6 right-6 h-0.5 bg-zinc-200 dark:bg-zinc-800 -translate-y-1/2 z-0" />
                {STEPS_LIST.map((step) => {
                  const isCompleted = step.num < 5;
                  const isCurrent = step.num === 5;

                  return (
                    <div key={step.num} className="relative z-10 flex flex-col items-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                          isCompleted
                            ? 'bg-emerald-500 text-white shadow-xs'
                            : isCurrent
                            ? 'bg-emerald-600 text-white ring-4 ring-emerald-500/20 shadow-md scale-110'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border border-zinc-300 dark:border-zinc-700'
                        }`}
                      >
                        {isCompleted ? <Tick02Icon size={14} /> : step.num}
                      </div>
                      <span
                        className={`text-[10px] font-medium mt-1 font-mono transition-colors ${
                          isCurrent
                            ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                            : 'text-zinc-500 dark:text-zinc-300'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <Badge variant="outline" className="text-[10px] font-mono tracking-wider border-zinc-300 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400 rounded-md">
                {isPasswordReset ? 'Password Reset' : 'Email Verification'}
              </Badge>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
                {isPasswordReset ? 'Verify Your Reset Code' : 'Verify Your Email'}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
                {isPasswordReset
                  ? 'Enter the 6-digit password reset code sent to '
                  : "We've sent a 6-digit security code to "}
                <span className="font-bold text-zinc-900 dark:text-white underline decoration-emerald-500 decoration-2">
                  {emailParam || 'your email'}
                </span>
              </p>
            </div>
          </div>

          {/* Success Animated Banner State */}
          {isSuccessVerified ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-6 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md animate-bounce">
                <CheckmarkCircle01Icon size={28} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                  Email Verified Successfully!
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Redirecting to your dashboard...
                </p>
              </div>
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

              {/* Segmented 6-Digit OTP Inputs */}
              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-center space-x-2 sm:space-x-2.5">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      value={digit}
                      disabled={isVerifying}
                      onChange={(e) => handleInputChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      onPaste={handlePaste}
                      className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-bold font-mono rounded-md bg-zinc-50 dark:bg-zinc-950 border transition-all duration-200 focus:outline-none focus:ring-2 ${
                        digit
                          ? 'border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/30'
                          : 'border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white focus:border-emerald-500 focus:ring-emerald-500/20'
                      }`}
                    />
                  ))}
                </div>

                {/* Expiry Timer & Resend Controls */}
                <div className="flex items-center justify-between text-xs px-1">
                  <div className="flex items-center space-x-1.5 text-zinc-500 dark:text-zinc-400">
                    <Clock01Icon size={14} className="text-emerald-500" />
                    <span>
                      {expiryTimer > 0 ? (
                        <>
                          Code expires in <strong className="font-mono text-zinc-900 dark:text-white">{formatTimer(expiryTimer)}</strong>
                        </>
                      ) : (
                        <span className="text-red-500 font-bold">Code Expired</span>
                      )}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={resendCooldown > 0 || isResending || isVerifying}
                    onClick={handleResendOtp}
                    className={`font-semibold text-xs transition-colors flex items-center space-x-1 ${
                      resendCooldown > 0 || isResending || isVerifying
                        ? 'text-zinc-400 cursor-not-allowed'
                        : 'text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer'
                    }`}
                  >
                    {isResending ? (
                      <>
                        <Loading03Icon size={14} className="animate-spin" />
                        <span>Resending...</span>
                      </>
                    ) : resendCooldown > 0 ? (
                      <span>Resend in {resendCooldown}s</span>
                    ) : (
                      <>
                        <RefreshIcon size={14} />
                        <span>Resend Code</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Manual Submit Button */}
                <Button
                  type="button"
                  disabled={!isOtpComplete || isVerifying || expiryTimer === 0}
                  onClick={() => submitOtp(otpCode)}
                  className="w-full py-2.5 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md hover:shadow-emerald-500/20 transition-all duration-300 cursor-pointer disabled:opacity-50"
                >
                  {isVerifying ? (
                    <span className="flex items-center justify-center space-x-2">
                      <Loading03Icon size={16} className="animate-spin" />
                      <span>Verifying Code...</span>
                    </span>
                  ) : (
                    <span className="flex items-center justify-center space-x-2">
                      <span>Verify & Continue</span>
                      <ArrowRight01Icon size={16} />
                    </span>
                  )}
                </Button>
              </div>

              {/* Security Footnote */}
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 text-left">
                <div className="flex items-center space-x-1.5">
                  <ShieldKeyIcon size={12} className="text-emerald-500 shrink-0" />
                  <span>Never share your verification code with anyone. ReCircle staff will never ask for your code.</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <LockKeyIcon size={12} className="text-emerald-500 shrink-0" />
                  <span>Enterprise 256-bit encrypted authentication session.</span>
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

export default OtpVerification;
