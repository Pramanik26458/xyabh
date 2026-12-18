import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ShieldCheck,
  User,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { PostKaroMark } from '../components/common/PostKaroLogo';
import authIllustration from '../../assets/postkaro-auth.jpg';
import authIllustrationDark from '../../assets/postkaro-auth-dark.jpg';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, verifyLoginOtp, resendLoginOtp, isLoading, error, clearError } = useAuthStore();

  const prefillEmail = location.state?.prefillEmail || '';
  const successMessage = location.state?.message;
  const from = location.state?.from?.pathname || '/';

  const [step, setStep] = useState('credentials');
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [localSuccess, setLocalSuccess] = useState(successMessage || '');

  const [loginEmail, setLoginEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState(60);
  const [isResending, setIsResending] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (step !== 'otp') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  useEffect(() => {
    if (step !== 'otp' || cooldown <= 0) return;
    const cdTimer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(cdTimer);
  }, [step, cooldown]);

  useEffect(() => {
    if (step === 'otp') {
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [step]);

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    clearError?.();

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      setLocalError('Please enter both your work email and password.');
      return;
    }

    try {
      const res = await login(cleanEmail, password);
      if (res?.requiresOtp) {
        setLoginEmail(res.email || cleanEmail);
        setOtpDigits(['', '', '', '', '', '']);
        setCooldown(60);
        setTimeLeft(600);
        setLocalSuccess(res.message || 'Verification code dispatched to your company email.');
        setStep('otp');
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setLocalError(err.message || 'Login failed. Please check your credentials.');
    }
  };

  const handleDigitChange = (index, value) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned && value !== '') return;

    const newDigits = [...otpDigits];
    newDigits[index] = cleaned.slice(-1);
    setOtpDigits(newDigits);
    setLocalError('');

    if (cleaned && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      const newDigits = [...otpDigits];
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setOtpDigits(newDigits);
      const nextIndex = Math.min(pasted.length, 5);
      inputRefs.current[nextIndex]?.focus();
    }
  };

  const fullOtp = otpDigits.join('');

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    clearError?.();

    if (fullOtp.length !== 6) {
      setLocalError('Please enter the complete 6-digit verification code.');
      return;
    }

    if (timeLeft <= 0) {
      setLocalError('Your OTP has expired. Please click Resend Code to obtain a fresh OTP.');
      return;
    }

    try {
      await verifyLoginOtp({
        email: loginEmail,
        otp: fullOtp,
      });
      navigate(from, { replace: true });
    } catch (err) {
      setLocalError(err.message || 'OTP verification failed. Please try again.');
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;
    setLocalError('');
    setIsResending(true);

    try {
      await resendLoginOtp({ email: loginEmail });
      setCooldown(60);
      setTimeLeft(600);
      setOtpDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      setLocalSuccess('A fresh 6-digit verification code has been dispatched.');
    } catch (err) {
      setLocalError(err.message || 'Failed to resend verification code.');
    } finally {
      setIsResending(false);
    }
  };

  const formatMinutes = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="relative w-screen min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row bg-[#F6F5EF] dark:bg-[#171A22] font-sans">
      {/* Mobile / Small Device Background Image */}
      <div className="lg:hidden absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src={authIllustration}
          alt="PostKaro workspace"
          aria-hidden="true"
          className="w-full h-full object-cover object-center opacity-20 dark:hidden"
        />
        <img
          src={authIllustrationDark}
          alt="PostKaro workspace"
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

      {/* Right Child (50% on Desktop, 100% on Mobile): Elevated Clean Login Card */}
      <div className="relative z-10 w-full lg:w-1/2 min-h-screen lg:min-h-0 lg:h-full flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[500px] h-[600px] bg-white/95 dark:bg-[#242B38]/95 backdrop-blur-sm border border-[#E5E8DE] dark:border-[#303A49] rounded-2xl shadow-modal overflow-hidden flex flex-col">
          {/* Subtle Top Brand Accent Bar */}
          <div className="h-1.5 w-full bg-postkaro-gradient shrink-0" />

          <div className="flex-1 flex flex-col justify-center p-5 sm:p-7 space-y-4 overflow-y-auto">
            {/* Centered Brand Identity */}
            <div className="flex flex-col items-center text-center space-y-2">
              <PostKaroMark className="w-11 h-11 shadow-sm" />
              <div>
                <h1 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-[#202725] dark:text-[#F4F6F8]">
                  {step === 'credentials' ? 'Welcome to PostKaro' : 'Two-Factor Verification'}
                </h1>
                <p className="text-xs sm:text-sm text-[#65736D] dark:text-[#A6B0BE] mt-1">
                  {step === 'credentials'
                    ? 'Sign in with your authorized workspace account'
                    : `Enter the 6-digit code sent to ${loginEmail}`}
                </p>
              </div>
            </div>

            {localSuccess && !localError && (
              <div className="flex items-start gap-2 p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-lg text-emerald-800 dark:text-emerald-300 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600" />
                <div className="flex-1 font-medium">{localSuccess}</div>
              </div>
            )}

            {(localError || error) && (
              <div className="flex items-start gap-2 p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-lg text-rose-800 dark:text-rose-300 text-xs">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600" />
                <div className="flex-1">{localError || error}</div>
              </div>
            )}

            {step === 'credentials' && (
              <>
                <form onSubmit={handleCredentialsSubmit} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Work Email
                    </label>
                    <div className="flex items-stretch rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-navy-900 overflow-hidden focus-within:bg-white dark:focus-within:bg-navy-900 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 transition-all">
                      <div className="w-10 flex items-center justify-center bg-slate-100/80 dark:bg-navy-800 border-r border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        autoComplete="email"
                        required
                        className="w-full h-10 px-3 text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    <div className="flex items-stretch rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-navy-900 overflow-hidden focus-within:bg-white dark:focus-within:bg-navy-900 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 transition-all relative">
                      <div className="w-10 flex items-center justify-center bg-slate-100/80 dark:bg-navy-800 border-r border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 shrink-0">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        autoComplete="current-password"
                        required
                        className="w-full h-10 pl-3 pr-10 text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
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

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={isLoading}
                    isLoading={isLoading}
                    className="w-full h-10 text-sm rounded-lg font-semibold tracking-wide shadow-sm"
                  >
                    <span>{isLoading ? 'Signing in...' : 'Sign In'}</span>
                    {!isLoading && <ArrowRight className="w-4 h-4" />}
                  </Button>
                </form>

                <div className="pt-3 border-t border-[#E5E8DE] dark:border-[#303A49] text-center text-xs text-[#65736D] dark:text-[#A6B0BE]">
                  <span>New to PostKaro? </span>
                  <Link
                    to="/register"
                    className="font-semibold text-[#397A67] dark:text-[#D5F36A] hover:underline"
                  >
                    Create an account
                  </Link>
                </div>
              </>
            )}

            {step === 'otp' && (
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>6-Digit Security Code</span>
                    <span
                      className={`font-mono text-xs tabular-nums ${timeLeft < 60 ? 'text-rose-600 font-bold' : 'text-slate-500'
                        }`}
                    >
                      Expires in {formatMinutes(timeLeft)}
                    </span>
                  </div>

                  <div className="flex gap-2 justify-between" onPaste={handlePaste}>
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (inputRefs.current[idx] = el)}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        className={`w-11 h-12 text-center text-lg font-bold font-mono rounded-lg border bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-white focus:outline-none transition-colors ${digit
                          ? 'border-brand-500 ring-2 ring-brand-500/20'
                          : 'border-slate-200 dark:border-slate-700 focus:border-brand-500'
                          }`}
                      />
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isLoading || fullOtp.length !== 6 || timeLeft <= 0}
                  isLoading={isLoading}
                  className="w-full h-10 text-sm rounded-lg"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{isLoading ? 'Verifying...' : 'Verify & Enter Workspace'}</span>
                </Button>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <span>Didn't receive the email?</span>
                  {cooldown > 0 ? (
                    <span className="text-slate-400 font-mono tabular-nums">
                      Resend in {cooldown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={isResending}
                      className="inline-flex items-center gap-1 font-semibold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`}
                      />
                      <span>Resend Code</span>
                    </button>
                  )}
                </div>

                <div className="pt-2.5 text-center border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('credentials');
                      setLocalError('');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};