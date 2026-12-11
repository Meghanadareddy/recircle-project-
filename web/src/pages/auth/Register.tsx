import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User02Icon,
  Mail01Icon,
  LockKeyIcon,
  EyeIcon,
  ViewOffIcon,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  CheckmarkCircle01Icon,
  AlertCircleIcon,
  Tick02Icon,
  Loading03Icon,
  Sun01Icon,
  Moon02Icon,
  Building01Icon,
  SmartPhone01Icon,
  ShieldKeyIcon,
  Target01Icon,
} from 'hugeicons-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import { useThemeStore } from '../../store/themeStore';
import { AppLogo } from '../../components/common/AppLogo';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Checkbox } from '../../components/ui/checkbox';

// Waste category options for factory registration
const AVAILABLE_CATEGORIES = [
  { id: 'plastic', label: 'Plastic Recycling' },
  { id: 'metal', label: 'Scrap Metal' },
  { id: 'glass', label: 'Glass Bottles' },
  { id: 'paper', label: 'Paper & Cardboard' },
  { id: 'e-waste', label: 'Electronic Waste' },
  { id: 'organic', label: 'Organic Compost' },
];

const registerWizardSchema = z
  .object({
    role: z.enum(['user', 'factory']),
    name: z
      .string()
      .min(1, 'Full name is required')
      .min(3, 'Name must be at least 3 characters')
      .max(120, 'Name cannot exceed 120 characters'),
    email: z
      .string()
      .min(1, 'Email address is required')
      .email('Please enter a valid email address'),
    password: z
      .string()
      .min(1, 'Password is required')
      .min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),

    // Factory-specific dynamic fields
    factoryName: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    pincode: z.string().optional(),
    phone: z.string().optional(),

    terms: z.boolean().refine((val) => val === true, {
      message: 'You must accept the Terms of Service and Privacy Policy',
    }),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }

    if (data.role === 'factory') {
      if (!data.factoryName || data.factoryName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['factoryName'],
          message: 'Factory name is required',
        });
      }
      if (!data.city || data.city.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['city'],
          message: 'City is required',
        });
      }
      if (!data.state || data.state.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['state'],
          message: 'State is required',
        });
      }
      if (!data.pincode || data.pincode.trim().length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['pincode'],
          message: 'Valid pincode is required',
        });
      }
    }
  });

type RegisterWizardValues = z.infer<typeof registerWizardSchema>;

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerAuth, isAuthenticated, user } = useAuth();
  const { showSuccess } = useNotification();
  const { theme, setTheme } = useThemeStore();

  // Wizard Step State (1: Account Type, 2: Profile, 3: Security, 4: Factory Details, 5: Review & Submit)
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [accountType, setAccountType] = useState<'user' | 'factory'>('user');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['plastic', 'metal']);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');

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
    setError,
    trigger,
    formState: { errors },
  } = useForm<RegisterWizardValues>({
    resolver: zodResolver(registerWizardSchema),
    defaultValues: {
      role: 'user',
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      factoryName: '',
      city: '',
      state: '',
      pincode: '',
      phone: '',
      terms: false,
    },
  });

  const formValues = watch();
  const emailValue = watch('email');
  const passwordValue = watch('password') || '';
  const confirmPasswordValue = watch('confirmPassword') || '';

  // Password Security Checklist Evaluation
  const hasMinLength = passwordValue.length >= 6;
  const hasUppercase = /[A-Z]/.test(passwordValue);
  const hasLowercase = /[a-z]/.test(passwordValue);
  const hasNumber = /[0-9]/.test(passwordValue);
  const hasSpecial = /[^A-Za-z0-9]/.test(passwordValue);

  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (!pass) return { score: 0, label: 'Weak', color: 'bg-zinc-300 dark:bg-zinc-700', text: 'text-zinc-400' };
    if (hasMinLength) score += 1;
    if (hasUppercase) score += 1;
    if (hasLowercase) score += 1;
    if (hasNumber) score += 1;
    if (hasSpecial) score += 1;

    if (score <= 2) return { score: 25, label: 'Weak', color: 'bg-red-500', text: 'text-red-500' };
    if (score === 3) return { score: 55, label: 'Fair', color: 'bg-amber-500', text: 'text-amber-500' };
    if (score === 4) return { score: 80, label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-500' };
    return { score: 100, label: 'Very Strong', color: 'bg-teal-400', text: 'text-teal-400' };
  };

  const strength = getPasswordStrength(passwordValue);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.getModifierState('CapsLock')) {
      setCapsLockOn(true);
    } else {
      setCapsLockOn(false);
    }
  };

  const toggleCategory = (catId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const selectAccountType = (type: 'user' | 'factory') => {
    setAccountType(type);
    setValue('role', type);
  };

  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  const handleDetectFactoryLocation = () => {
    if (!navigator.geolocation) {
      toast.error('GPS geolocation is not supported by your browser.');
      return;
    }

    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
            { headers: { 'User-Agent': 'ReCircleWastePlatform/1.0' } }
          );

          if (response.ok) {
            const data = await response.json();
            const addr = data.address || {};
            const detectedCity = addr.city || addr.town || addr.village || addr.suburb || addr.county || '';
            const detectedState = addr.state || addr.region || '';
            const detectedPincode = addr.postcode || '';

            if (detectedCity) setValue('city', detectedCity, { shouldValidate: true });
            if (detectedState) setValue('state', detectedState, { shouldValidate: true });
            if (detectedPincode) setValue('pincode', detectedPincode, { shouldValidate: true });

            toast.success(`Location detected: ${detectedCity || 'Coordinates'}, ${detectedState || ''}`);
          } else {
            toast.success(`Captured location coordinates (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
          }
        } catch {
          toast.success(`Captured location coordinates (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
        } finally {
          setIsDetectingLocation(false);
        }
      },
      (err) => {
        setIsDetectingLocation(false);
        toast.error(`Geolocation error: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Step Validation before Proceeding
  const handleNextStep = async () => {
    setErrorMessage(null);

    if (currentStep === 1) {
      setSlideDirection('next');
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      const isValid = await trigger(['name', 'email', 'terms']);
      if (!isValid) return;
      setSlideDirection('next');
      setCurrentStep(3);
      return;
    }

    if (currentStep === 3) {
      const isValid = await trigger(['password', 'confirmPassword']);
      if (!isValid) return;

      setSlideDirection('next');
      setCurrentStep(4);
      return;
    }

    if (currentStep === 4) {
      if (accountType === 'factory') {
        const isValid = await trigger(['factoryName', 'city', 'state', 'pincode']);
        if (!isValid) return;
        setSlideDirection('next');
        setCurrentStep(5);
      }
      return;
    }
  };

  const handlePrevStep = () => {
    setErrorMessage(null);
    setSlideDirection('prev');
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const onSubmit = async (values: RegisterWizardValues) => {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        role: accountType,
        ...(accountType === 'factory' && {
          factory_name: values.factoryName?.trim() || values.name.trim(),
          city: values.city?.trim(),
          state: values.state?.trim(),
          pincode: values.pincode?.trim(),
          categories: selectedCategories,
        }),
        phone: values.phone?.trim() || undefined,
      };

      await registerAuth(payload);

      showSuccess('Registration Successful! We have sent an OTP code to your email.');

      // Redirect to Email Verification OTP Page with email & role
      navigate(
        `/verify-email?email=${encodeURIComponent(values.email.trim().toLowerCase())}&role=${accountType}`
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.error?.message ||
        err?.response?.data?.message ||
        err?.response?.data?.detail ||
        err?.message ||
        'Registration failed. Please verify your details and try again.';
      setErrorMessage(msg);
      toast.error(typeof msg === 'string' ? msg : 'Registration failed. User already exists.');

      if (typeof msg === 'string' && msg.toLowerCase().includes('phone')) {
        setError('phone', { type: 'manual', message: 'This phone number is already registered to another account.' });
        if (accountType === 'factory') setCurrentStep(4);
      } else if (typeof msg === 'string' && msg.toLowerCase().includes('email')) {
        setError('email', { type: 'manual', message: 'This email address is already registered. Please sign in instead.' });
        setCurrentStep(2);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step Labels for Wizard Stepper
  const totalSteps = accountType === 'factory' ? 5 : 4;
  const reviewStepNum = accountType === 'factory' ? 5 : 4;

  const STEPS_LIST = [
    { num: 1, label: 'Account' },
    { num: 2, label: 'Profile' },
    { num: 3, label: 'Security' },
    ...(accountType === 'factory' ? [{ num: 4, label: 'Factory' }] : []),
    { num: reviewStepNum, label: 'Review' },
  ];

  return (
    <div className="h-screen w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white flex flex-col xl:flex-row overflow-hidden font-sans transition-colors duration-300 relative">
      {/* 1. Left Column: Onboarding Value Propositions & Live Telemetry (XL screens +) */}
      <div className="hidden xl:flex xl:w-[40%] h-screen relative flex-col justify-between p-8 xl:p-12 border-r border-zinc-200 dark:border-zinc-800/80 bg-zinc-900 dark:bg-zinc-950 text-white select-none shrink-0 overflow-hidden">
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
              ONBOARDING WIZARD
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
              <span>Step {currentStep} of {accountType === 'factory' ? 5 : 4}</span>
            </span>

            <h1 className="text-4xl font-black text-white tracking-tight leading-[1.15] break-words">
              Join the Next-Gen <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-300">Circular Network</span>
            </h1>

            <p className="text-xs xl:text-sm text-zinc-300 leading-relaxed">
              Complete your guided onboarding in under 2 minutes. ReCircle connects corporate waste generators with certified recyclers using automated scale weigh-ins and instant green credit settlements.
            </p>
          </motion.div>

          {/* Key Features List */}
          <div className="space-y-2.5 pt-1">
            {[
              'Guided Step-by-Step Security Setup',
              'Instant Email OTP Verification — Zero SMS Delays',
              'ISO 14064 Scope 3 ESG Compliance Reporting',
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
              <div className="text-lg font-bold text-white">₹ 4.8Cr+</div>
              <div className="text-[10px] font-medium text-zinc-400">Green Payouts</div>
            </div>
            <div className="space-y-0.5">
              <div className="text-lg font-bold text-white">120+</div>
              <div className="text-[10px] font-medium text-zinc-400">Recycling Plants</div>
            </div>
            <div className="space-y-0.5">
              <div className="text-lg font-bold text-white">100%</div>
              <div className="text-[10px] font-medium text-zinc-400">ESG Audit Ready</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Right Column: Perfectly Centered Fixed Onboarding Wizard Card */}
      <div className="w-full xl:w-[60%] h-screen flex flex-col items-center justify-center p-4 sm:p-6 relative bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
        {/* Background Ambient Grid & Glow Overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-emerald-500/15 via-teal-500/10 to-transparent blur-3xl rounded-full" />
          <div className="absolute inset-0 bg-grid-pattern-light dark:bg-grid-pattern-dark opacity-10 dark:opacity-20" />
        </div>

        {/* Wizard Card Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative z-10 w-full max-w-[520px] bg-white dark:bg-zinc-900 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-md p-5 sm:p-6 shadow-xl space-y-4 text-zinc-900 dark:text-white mx-auto my-auto"
        >
          {/* Card Header */}
          <div className="space-y-2.5 text-center">
            <div className="flex justify-center">
              <AppLogo size={38} animated showText={false} />
            </div>

            <div className="space-y-0.5">
              <Badge variant="outline" className="text-[10px] font-mono tracking-wider border-zinc-300 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400 rounded-md">
                Enterprise Recycling Platform
              </Badge>
              <h2 className="text-xl font-black tracking-tight text-zinc-900 dark:text-white">
                Create Your Account
              </h2>
            </div>

            {/* Stepper Progress Bar */}
            <div className="pt-1">
              <div className="flex items-center justify-between relative px-2">
                {/* Connecting Bar */}
                <div className="absolute top-1/2 left-6 right-6 h-0.5 bg-zinc-200 dark:bg-zinc-800 -translate-y-1/2 z-0" />

                {STEPS_LIST.map((step) => {
                  const isCompleted = step.num < currentStep;
                  const isCurrent = step.num === currentStep;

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
                            : isCompleted
                            ? 'text-zinc-700 dark:text-zinc-300'
                            : 'text-zinc-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Alert Error Component */}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="animate-shake p-3 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 text-xs flex items-start space-x-2.5"
            >
              <AlertCircleIcon size={16} className="shrink-0 mt-0.5" />
              <div className="flex-1 font-medium text-left">{errorMessage}</div>
            </motion.div>
          )}

          {/* Wizard Form Controls */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <AnimatePresence mode="wait">
              {/* STEP 1: CHOOSE ACCOUNT TYPE */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: slideDirection === 'next' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDirection === 'next' ? -20 : 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-3 text-left"
                >
                  <div className="space-y-0.5 text-center sm:text-left">
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      Step 1: Choose Account Type
                    </h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Select how you will participate in the ReCircle circular ecosystem.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {/* Card 1: Individual User */}
                    <div
                      onClick={() => selectAccountType('user')}
                      className={`p-4 rounded-md border-2 transition-all cursor-pointer relative flex flex-col justify-between space-y-3 hover:scale-[1.01] ${
                        accountType === 'user'
                          ? 'border-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10 shadow-md ring-2 ring-emerald-500/20'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="p-2 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          <User02Icon size={20} />
                        </div>
                        {accountType === 'user' && (
                          <span className="p-1 rounded-full bg-emerald-500 text-white">
                            <Tick02Icon size={12} />
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white">
                          Individual User
                        </h4>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                          Earn rewards for disposing recyclables & schedule waste pickups.
                        </p>
                      </div>

                      <div className="pt-1.5 border-t border-zinc-200 dark:border-zinc-800/80 space-y-1 text-[10px] text-zinc-600 dark:text-zinc-400">
                        <div className="flex items-center space-x-1.5">
                          <Tick02Icon size={11} className="text-emerald-500" />
                          <span>Green Credit Wallet</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Tick02Icon size={11} className="text-emerald-500" />
                          <span>Doorstep Pickups</span>
                        </div>
                      </div>
                    </div>

                    {/* Card 2: Factory Partner */}
                    <div
                      onClick={() => selectAccountType('factory')}
                      className={`p-4 rounded-md border-2 transition-all cursor-pointer relative flex flex-col justify-between space-y-3 hover:scale-[1.01] ${
                        accountType === 'factory'
                          ? 'border-teal-500 bg-teal-500/5 dark:bg-teal-500/10 shadow-md ring-2 ring-teal-500/20'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="p-2 rounded-md bg-teal-500/15 text-teal-600 dark:text-teal-400">
                          <Building01Icon size={20} />
                        </div>
                        {accountType === 'factory' && (
                          <span className="p-1 rounded-full bg-teal-500 text-white">
                            <Tick02Icon size={12} />
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white">
                          Factory Partner
                        </h4>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                          Receive verified bulk waste shipments & scale weigh-ins.
                        </p>
                      </div>

                      <div className="pt-1.5 border-t border-zinc-200 dark:border-zinc-800/80 space-y-1 text-[10px] text-zinc-600 dark:text-zinc-400">
                        <div className="flex items-center space-x-1.5">
                          <Tick02Icon size={11} className="text-teal-500" />
                          <span>Waste Marketplace</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Tick02Icon size={11} className="text-teal-500" />
                          <span>Scope 3 Reports</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: PERSONAL INFORMATION */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: slideDirection === 'next' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDirection === 'next' ? -20 : 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-3 text-left"
                >
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      Step 2: Personal Details
                    </h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Provide your full name and official email address for account setup.
                    </p>
                  </div>

                  {/* Full Name Field */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Full Name
                    </label>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                        <User02Icon size={16} />
                      </div>

                      <input
                        type="text"
                        placeholder="John Doe"
                        disabled={isSubmitting}
                        {...register('name')}
                        className={`w-full pl-9 pr-3 py-2 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border transition-all focus:outline-none focus:ring-2 ${
                          errors.name
                            ? 'border-red-500 focus:ring-red-500/20'
                            : 'border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:ring-emerald-500/20'
                        }`}
                      />
                    </div>

                    {errors.name && (
                      <p className="text-[11px] text-red-500 font-medium flex items-center space-x-1">
                        <AlertCircleIcon size={12} />
                        <span>{errors.name.message}</span>
                      </p>
                    )}
                  </div>

                  {/* Email Address Field */}
                  <div className="space-y-1">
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

                  {/* Terms & Conditions Checkbox */}
                  <div className="pt-1">
                    <label className="flex items-start space-x-2 cursor-pointer select-none">
                      <Checkbox
                        id="terms"
                        disabled={isSubmitting}
                        checked={formValues.terms}
                        onCheckedChange={(checked) => setValue('terms', Boolean(checked))}
                        className="mt-0.5"
                      />
                      <span className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-normal">
                        I agree to the{' '}
                        <Link to="/privacy-policy" className="text-emerald-600 dark:text-emerald-400 underline font-semibold">
                          Privacy Policy
                        </Link>{' '}
                        and{' '}
                        <Link to="/terms-of-service" className="text-emerald-600 dark:text-emerald-400 underline font-semibold">
                          Terms of Service
                        </Link>
                        .
                      </span>
                    </label>

                    {errors.terms && (
                      <p className="text-[11px] text-red-500 font-medium mt-1 flex items-center space-x-1">
                        <AlertCircleIcon size={12} />
                        <span>{errors.terms.message}</span>
                      </p>
                    )}
                  </div>
                </motion.div>
              )}

              {/* STEP 3: ACCOUNT SECURITY */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: slideDirection === 'next' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDirection === 'next' ? -20 : 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-3 text-left"
                >
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      Step 3: Account Security
                    </h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Create a high-entropy password to protect your account.
                    </p>
                  </div>

                  {/* Password Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                    {/* Password Field */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                          Password
                        </label>

                        {capsLockOn && (
                          <span className="text-[9px] font-bold text-amber-500">
                            Caps Lock ON
                          </span>
                        )}
                      </div>

                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-zinc-400">
                          <LockKeyIcon size={15} />
                        </div>

                        <input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••••••"
                          disabled={isSubmitting}
                          onKeyDown={handleKeyDown}
                          onKeyUp={handleKeyDown}
                          {...register('password')}
                          className={`w-full pl-8 pr-8 py-2 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border transition-all focus:outline-none focus:ring-2 ${
                            errors.password
                              ? 'border-red-500 focus:ring-red-500/20'
                              : 'border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:ring-emerald-500/20'
                          }`}
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                        >
                          {showPassword ? <ViewOffIcon size={15} /> : <EyeIcon size={15} />}
                        </button>
                      </div>

                      {errors.password && (
                        <p className="text-[10px] text-red-500 font-medium flex items-center space-x-1">
                          <AlertCircleIcon size={11} />
                          <span>{errors.password.message}</span>
                        </p>
                      )}
                    </div>

                    {/* Confirm Password Field */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                          Confirm Password
                        </label>
                        {confirmPasswordValue && passwordValue === confirmPasswordValue && (
                          <span className="text-[9px] text-emerald-500 font-bold flex items-center space-x-0.5 font-mono">
                            <CheckmarkCircle01Icon size={11} />
                            <span>Match</span>
                          </span>
                        )}
                      </div>

                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-zinc-400">
                          <LockKeyIcon size={15} />
                        </div>

                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="••••••••••••"
                          disabled={isSubmitting}
                          {...register('confirmPassword')}
                          className={`w-full pl-8 pr-8 py-2 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border transition-all focus:outline-none focus:ring-2 ${
                            errors.confirmPassword
                              ? 'border-red-500 focus:ring-red-500/20'
                              : 'border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:ring-emerald-500/20'
                          }`}
                        />

                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                        >
                          {showConfirmPassword ? <ViewOffIcon size={15} /> : <EyeIcon size={15} />}
                        </button>
                      </div>

                      {errors.confirmPassword && (
                        <p className="text-[10px] text-red-500 font-medium flex items-center space-x-1">
                          <AlertCircleIcon size={11} />
                          <span>{errors.confirmPassword.message}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Password Strength Bar & Live Security Checklist */}
                  {passwordValue && (
                    <div className="space-y-2 p-2.5 bg-zinc-100 dark:bg-zinc-950 rounded-md border border-zinc-200 dark:border-zinc-800">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-medium">
                          <span className="text-zinc-500 dark:text-zinc-400">Password Strength</span>
                          <span className={strength.text}>{strength.label}</span>
                        </div>
                        <div className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${strength.color} transition-all duration-300 rounded-full`}
                            style={{ width: `${strength.score}%` }}
                          />
                        </div>
                      </div>

                      {/* Live Security Checklist */}
                      <div className="grid grid-cols-2 gap-1.5 text-[9px]">
                        <div className={`flex items-center space-x-1 ${hasMinLength ? 'text-emerald-500 font-bold' : 'text-zinc-400'}`}>
                          <Tick02Icon size={11} />
                          <span>Min 6 chars</span>
                        </div>
                        <div className={`flex items-center space-x-1 ${hasUppercase ? 'text-emerald-500 font-bold' : 'text-zinc-400'}`}>
                          <Tick02Icon size={11} />
                          <span>Uppercase (A-Z)</span>
                        </div>
                        <div className={`flex items-center space-x-1 ${hasNumber ? 'text-emerald-500 font-bold' : 'text-zinc-400'}`}>
                          <Tick02Icon size={11} />
                          <span>Number (0-9)</span>
                        </div>
                        <div className={`flex items-center space-x-1 ${hasSpecial ? 'text-emerald-500 font-bold' : 'text-zinc-400'}`}>
                          <Tick02Icon size={11} />
                          <span>Special char</span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 4: FACTORY DETAILS (CONDITIONAL - FACTORY PARTNER ONLY) */}
              {currentStep === 4 && accountType === 'factory' && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: slideDirection === 'next' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDirection === 'next' ? -20 : 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-3 text-left"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-bold text-teal-600 dark:text-teal-400 flex items-center space-x-2">
                        <Building01Icon size={16} />
                        <span>Step 4: Factory Facility Details</span>
                      </h3>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Configure your recycling plant location and accepted materials.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleDetectFactoryLocation}
                      disabled={isDetectingLocation}
                      className="flex items-center space-x-1.5 text-[11px] font-bold px-2.5 py-1 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition-all cursor-pointer shadow-xs shrink-0"
                    >
                      {isDetectingLocation ? (
                        <Loading03Icon size={13} className="animate-spin" />
                      ) : (
                        <Target01Icon size={13} className="text-emerald-500" />
                      )}
                      <span>{isDetectingLocation ? 'Detecting...' : 'Auto-Detect Location'}</span>
                    </button>
                  </div>

                  {/* Factory Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Factory Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                        <Building01Icon size={15} />
                      </div>
                      <input
                        type="text"
                        placeholder="Apex Green Recycling Facility"
                        disabled={isSubmitting}
                        {...register('factoryName')}
                        className="w-full pl-8 pr-3 py-1.5 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    {errors.factoryName && (
                      <p className="text-[10px] text-red-500 font-medium">
                        {errors.factoryName.message}
                      </p>
                    )}
                  </div>

                  {/* Location Grid: City, State, Pincode */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-semibold text-zinc-700 dark:text-zinc-300">
                        City
                      </label>
                      <input
                        type="text"
                        placeholder="Hyderabad"
                        disabled={isSubmitting}
                        {...register('city')}
                        className="w-full px-2.5 py-1.5 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-0.5">
                      <label className="text-[10px] font-semibold text-zinc-700 dark:text-zinc-300">
                        State
                      </label>
                      <input
                        type="text"
                        placeholder="Telangana"
                        disabled={isSubmitting}
                        {...register('state')}
                        className="w-full px-2.5 py-1.5 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-0.5">
                      <label className="text-[10px] font-semibold text-zinc-700 dark:text-zinc-300">
                        Pincode
                      </label>
                      <input
                        type="text"
                        placeholder="500081"
                        disabled={isSubmitting}
                        {...register('pincode')}
                        className="w-full px-2.5 py-1.5 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Contact Number (Optional) */}
                  <div className="space-y-0.5">
                    <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                      Contact Phone <span className="text-zinc-400 font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                        <SmartPhone01Icon size={15} />
                      </div>
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        disabled={isSubmitting}
                        {...register('phone')}
                        className="w-full pl-8 pr-3 py-1.5 rounded-md text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-800 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Waste Categories Multi Select */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
                      <span>Waste Categories Accepted</span>
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {selectedCategories.length} Selected
                      </span>
                    </label>

                    <div className="flex flex-wrap gap-1">
                      {AVAILABLE_CATEGORIES.map((cat) => {
                        const isSelected = selectedCategories.includes(cat.id);
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => toggleCategory(cat.id)}
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-teal-500/15 border-teal-500/40 text-teal-600 dark:text-teal-400 font-bold'
                                : 'bg-zinc-100 dark:bg-zinc-950 border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP REVIEW & SUBMIT */}
              {currentStep === reviewStepNum && (
                <motion.div
                  key="stepReview"
                  initial={{ opacity: 0, x: slideDirection === 'next' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDirection === 'next' ? -20 : 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-3 text-left"
                >
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      Step {reviewStepNum}: Review & Create Account
                    </h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Verify your account details before creating your enterprise account.
                    </p>
                  </div>

                  {/* Summary Review Card */}
                  <div className="p-3 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-md space-y-2 text-[11px]">
                    <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500 dark:text-zinc-400">Account Type</span>
                      <Badge variant="outline" className="font-mono text-[9px] border-emerald-500/30 text-emerald-500 bg-emerald-500/10">
                        {accountType === 'factory' ? 'Factory Partner' : 'Individual User'}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500 dark:text-zinc-400">Full Name</span>
                      <span className="font-semibold text-zinc-900 dark:text-white">{formValues.name || '—'}</span>
                    </div>

                    <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500 dark:text-zinc-400">Email Address</span>
                      <span className="font-semibold text-zinc-900 dark:text-white">{formValues.email || '—'}</span>
                    </div>

                    {accountType === 'factory' && (
                      <>
                        <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-zinc-800">
                          <span className="text-zinc-500 dark:text-zinc-400">Factory Name</span>
                          <span className="font-semibold text-zinc-900 dark:text-white">{formValues.factoryName || '—'}</span>
                        </div>

                        <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-zinc-800">
                          <span className="text-zinc-500 dark:text-zinc-400">Location</span>
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            {formValues.city}, {formValues.state} ({formValues.pincode})
                          </span>
                        </div>

                        <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-zinc-800">
                          <span className="text-zinc-500 dark:text-zinc-400">Categories</span>
                          <span className="font-semibold text-emerald-500 font-mono text-[10px]">
                            {selectedCategories.join(', ')}
                          </span>
                        </div>
                      </>
                    )}

                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-zinc-500 dark:text-zinc-400">Terms Accepted</span>
                      <span className="text-emerald-500 font-bold flex items-center space-x-1">
                        <Tick02Icon size={12} />
                        <span>Accepted</span>
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-md text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center space-x-2">
                    <ShieldKeyIcon size={14} className="shrink-0" />
                    <span>An Email OTP will be sent to <strong>{formValues.email}</strong> upon creation.</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stepper Navigation Action Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <Button
                type="button"
                variant="outline"
                disabled={currentStep === 1 || isSubmitting}
                onClick={handlePrevStep}
                className="py-2 px-3 rounded-md border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <ArrowLeft01Icon size={15} className="mr-1" />
                <span>Back</span>
              </Button>

              {currentStep < totalSteps ? (
                <Button
                  type="button"
                  onClick={handleNextStep}
                  className="py-2 px-4 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md transition-all duration-300 cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight01Icon size={15} className="ml-1" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2 px-5 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md hover:shadow-emerald-500/20 transition-all duration-300 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center space-x-2">
                      <Loading03Icon size={15} className="animate-spin" />
                      <span>Creating Account...</span>
                    </span>
                  ) : (
                    <span className="flex items-center justify-center space-x-2">
                      <span>Create Account</span>
                      <ArrowRight01Icon size={15} />
                    </span>
                  )}
                </Button>
              )}
            </div>
          </form>

          {/* Secondary Action Link */}
          <div className="text-center pt-1">
            <Link
              to="/login"
              className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Already have an account? Sign In →
            </Link>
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

export default Register;
