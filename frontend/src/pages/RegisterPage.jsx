import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { PostKaroMark } from '../components/common/PostKaroLogo';
import authIllustration from '../../assets/postkaro-auth.jpg';
import authIllustrationDark from '../../assets/postkaro-auth-dark.jpg';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, isLoading, error, clearError } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const normalizedEmail = email.trim().toLowerCase();
  const hasEmailEntered = normalizedEmail.length > 0;
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
  const showEmailWarning = hasEmailEntered && !isValidEmail;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    clearError?.();

    if (!name.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }

    if (!isValidEmail) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    try {
      await register({
        name: name.trim(),
        email: normalizedEmail,
        password,
        confirmPassword,
      });

      navigate('/login', {
        state: {
          prefillEmail: normalizedEmail,
          message: 'Account registered successfully! Please sign in with your company email.',
        },
      });
    } catch (err) {
      setLocalError(err.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="relative w-screen min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row bg-[#F6F5EF] dark:bg-[#171A22] font-sans">
      {/* Mobile / Small Device Background Image */}
      <div className="lg:hidden absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src={authIllustration}
          alt="PostKaro registration"
          aria-hidden="true"
          className="w-full h-full object-cover object-center opacity-20 dark:hidden"
        />
        <img
          src={authIllustrationDark}
          alt="PostKaro registration"
          aria-hidden="true"
          className="hidden dark:block w-full h-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-[#F6F5EF]/70 dark:bg-[#171A22]/80 backdrop-blur-[2px]" />
      </div>

      {/* Left Child (50% on Desktop): Studio Editorial Illustration & Content */}
      <div className="hidden lg:flex lg:w-1/2 h-full flex-col items-center justify-center p-6 xl:p-10 text-center space-y-4">
        <div className="w-full max-w-[600px] max-h-[calc(100vh-190px)] aspect-square overflow-hidden rounded-2xl border border-[#E5E8DE] dark:border-[#303A49] shadow-surface-md">
          <img
            src={authIllustration}
            alt="PostKaro social media management workspace"
            className="w-full h-full object-cover object-center block dark:hidden"
          />
          <img
            src={authIllustrationDark}
            alt="PostKaro social media management workspace"
            className="w-full h-full object-cover object-center hidden dark:block"
          />
        </div>

        <div className="max-w-md space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#F2F7F4] dark:bg-[#242B38] text-[#102C2A] dark:text-[#D5F36A] border border-[#397A67]/30 dark:border-[#303A49]">
            PostKaro · Create. Schedule. Publish.
          </span>
          <h2 className="text-2xl font-display font-bold tracking-tight text-[#202725] dark:text-[#F4F6F8]">
            Your social media. Your momentum.
          </h2>
          <p className="text-sm text-[#65736D] dark:text-[#A6B0BE] leading-relaxed">
            An intelligent social media management platform for modern businesses and creators. Draft AI-assisted campaigns, approve, and publish seamlessly.
          </p>
        </div>
      </div>

      {/* Right Child (50% on Desktop, 100% on Mobile): Elevated Clean Registration Card */}
      <div className="relative z-10 w-full lg:w-1/2 min-h-screen lg:min-h-0 lg:h-full flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[500px] h-[600px] bg-white/95 dark:bg-[#242B38]/95 backdrop-blur-sm border border-[#E5E8DE] dark:border-[#303A49] rounded-2xl shadow-modal overflow-hidden flex flex-col">
          {/* Subtle Top Brand Accent Bar */}
          <div className="h-1.5 w-full bg-postkaro-gradient shrink-0" />

          <div className="flex-1 flex flex-col justify-center p-5 sm:p-7 space-y-3.5 overflow-y-auto">
            {/* Centered Brand Identity */}
            <div className="flex flex-col items-center text-center space-y-2">
              <PostKaroMark className="w-11 h-11 shadow-sm" />
              <div>
                <h1 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-[#202725] dark:text-[#F4F6F8]">
                  Create PostKaro Account
                </h1>
                <p className="text-xs sm:text-sm text-[#65736D] dark:text-[#A6B0BE] mt-1">
                  Register for your PostKaro workspace account
                </p>
              </div>
            </div>

            {(localError || error) && (
              <div className="flex items-start gap-2 p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-lg text-rose-800 dark:text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <div className="flex-1">{localError || error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <div className="flex items-stretch rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-navy-900 overflow-hidden focus-within:bg-white dark:focus-within:bg-navy-900 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 transition-all">
                  <div className="w-10 flex items-center justify-center bg-slate-100/80 dark:bg-navy-800 border-r border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sarah Connor"
                    required
                    className="w-full h-9 px-3 text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address
                  </label>
                  {isValidEmail && (
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                      Valid email
                    </span>
                  )}
                </div>
                <div
                  className={`flex items-stretch rounded-xl border bg-slate-50/80 dark:bg-navy-900 overflow-hidden focus-within:bg-white dark:focus-within:bg-navy-900 focus-within:ring-2 transition-all ${showEmailWarning
                    ? 'border-rose-400 focus-within:ring-rose-400/20 focus-within:border-rose-500'
                    : 'border-slate-200 dark:border-slate-700 focus-within:ring-brand-500/20 focus-within:border-brand-500'
                    }`}
                >
                  <div className="w-10 flex items-center justify-center bg-slate-100/80 dark:bg-navy-800 border-r border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full h-9 px-3 text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>
                {showEmailWarning && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    Please enter a valid email address.
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Password (min 8 characters)
                </label>
                <div className="flex items-stretch rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-navy-900 overflow-hidden focus-within:bg-white dark:focus-within:bg-navy-900 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 transition-all relative">
                  <div className="w-10 flex items-center justify-center bg-slate-100/80 dark:bg-navy-800 border-r border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="new-password"
                    required
                    className="w-full h-9 pl-3 pr-10 text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Confirm Password
                </label>
                <div className="flex items-stretch rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-navy-900 overflow-hidden focus-within:bg-white dark:focus-within:bg-navy-900 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 transition-all">
                  <div className="w-10 flex items-center justify-center bg-slate-100/80 dark:bg-navy-800 border-r border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="new-password"
                    required
                    className="w-full h-9 px-3 text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isLoading || showEmailWarning}
                isLoading={isLoading}
                className="w-full h-10 text-sm rounded-xl font-semibold tracking-wide shadow-sm mt-1"
              >
                <span>{isLoading ? 'Creating Account...' : 'Register Account'}</span>
                {!isLoading && <ArrowRight className="w-4 h-4" />}
              </Button>
            </form>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
              <span>Already registered? </span>
              <Link
                to="/login"
                className="font-semibold text-brand-600 dark:text-brand-400 hover:underline"
              >
                Sign in to your account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
