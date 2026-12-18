import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Mail, CheckCircle2, AlertCircle, RefreshCw, KeyRound } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { PostKaroMark } from '../components/common/PostKaroLogo';

export const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { verifyEmail, resendVerification, isLoading, error, clearError } = useAuthStore();

  const initialEmail = searchParams.get('email') || location.state?.email || '';
  const [email, setEmail] = useState(initialEmail);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [localError, setLocalError] = useState('');
  const [localSuccess, setLocalSuccess] = useState(location.state?.message || '');

  const [cooldown, setCooldown] = useState(60);
  const [isResending, setIsResending] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);

  const inputRefs = useRef([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const cdTimer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(cdTimer);
  }, [cooldown]);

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

  const autoFillOtp = (code) => {
    if (!code) return;
    const clean = String(code).trim().slice(0, 6);
    const digits = clean.split('');
    const newDigits = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = digits[i] || '';
    }
    setOtpDigits(newDigits);
    setLocalError('');
    inputRefs.current[5]?.focus();
  };

  const fullOtp = otpDigits.join('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    clearError?.();

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    if (fullOtp.length !== 6) {
      setLocalError('Please enter the full 6-digit verification code.');
      return;
    }

    if (timeLeft <= 0) {
      setLocalError('Your OTP has expired. Please click Resend Code to obtain a fresh OTP.');
      return;
    }

    try {
      await verifyEmail({ email: email.trim().toLowerCase(), otp: fullOtp });
      setLocalSuccess('Authentication successful! Entering dashboard...');
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 800);
    } catch (err) {
      setLocalError(err.message || 'OTP verification failed. Please try again.');
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;
    setLocalError('');
    setLocalSuccess('');
    setIsResending(true);

    try {
      await resendVerification({ email: email.trim().toLowerCase() });
      setCooldown(60);
      setTimeLeft(600);
      setOtpDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      setLocalSuccess('A fresh 6-digit OTP has been dispatched to your email.');
    } catch (err) {
      setLocalError(err.message || 'Failed to resend OTP.');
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
    <div className="min-h-screen flex items-center justify-center bg-[#F6F5EF] dark:bg-[#171A22] px-4 py-12 font-sans">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex">
            <PostKaroMark className="w-12 h-12 shadow-surface" />
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-[#202725] dark:text-[#F4F6F8]">
            Verify Workspace Email
          </h1>
          <p className="text-xs sm:text-sm text-[#65736D] dark:text-[#A6B0BE]">
            Enter the 6-digit security code sent to your inbox
          </p>
        </div>

        <div className="bg-white dark:bg-[#242B38] border border-[#E5E8DE] dark:border-[#303A49] rounded-xl shadow-surface p-6 sm:p-7 space-y-5">
          {localSuccess && (
            <div className="flex items-start gap-2.5 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-md text-emerald-800 dark:text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <div className="flex-1 font-medium">{localSuccess}</div>
            </div>
          )}

          {(localError || error) && (
            <div className="flex items-start gap-2.5 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-md text-rose-800 dark:text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <div className="flex-1">{localError || error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Company Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full h-10 pl-9 pr-3 text-sm bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  6-Digit Verification Code
                </label>
                <span
                  className={`text-xs font-mono font-medium tabular-nums ${timeLeft < 120 ? 'text-rose-500' : 'text-slate-500 dark:text-slate-400'
                    }`}
                >
                  Expires in {formatMinutes(timeLeft)}
                </span>
              </div>

              <div className="flex justify-between gap-2" onPaste={handlePaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (inputRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="w-11 h-12 text-center text-lg font-bold font-mono bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors"
                  />
                ))}
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading || fullOtp.length !== 6 || timeLeft <= 0}
              isLoading={isLoading}
              className="w-full"
            >
              <KeyRound className="w-4 h-4" />
              <span>{isLoading ? 'Verifying Code...' : 'Activate Account'}</span>
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Didn't receive the email?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || isResending}
              className={`inline-flex items-center gap-1.5 font-semibold ${cooldown > 0 || isResending
                ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                : 'text-brand-600 dark:text-brand-400 hover:underline'
                }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
              <span className="tabular-nums">
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
              </span>
            </button>
          </div>

          <div className="text-center pt-1">
            <Link
              to="/login"
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400"
            >
              ← Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
