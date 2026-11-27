import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, Loader2, KeyRound, ShieldCheck } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface PasswordEntranceProps {
  passwordConfigured: boolean;
  onPasswordConfigured: () => void;
  onUnlocked: () => Promise<void> | void;
}

export function PasswordEntrance({
  passwordConfigured,
  onPasswordConfigured,
  onUnlocked,
}: PasswordEntranceProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);

  // First-run owner setup state (only displayed if SITE_PASSWORD is not yet set in server env)
  const [setupPassword, setSetupPassword] = useState('');
  const [showSetupPassword, setShowSetupPassword] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [isSettingUp, setIsSettingUp] = useState(false);

  const handleUnlockSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isVerifying || isUnlocked) return;

    setErrorMessage(null);

    if (!password) {
      setErrorMessage("Oops! That's not the secret password. Try again. ♡");
      setShakeTick((n) => n + 1);
      return;
    }

    setIsVerifying(true);

    try {
      const response = await fetch('/api/auth/unlock', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ password }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        authenticated?: boolean;
        error?: string;
      };

      if (response.ok && data.authenticated) {
        setIsUnlocked(true);
        setPassword('');
        soundEngine.playGentleChime([523.25, 659.25, 783.99]);
        // Allow the golden lock-opening animation to shine before smoothly transitioning
        window.setTimeout(() => {
          void onUnlocked();
        }, 950);
      } else {
        setErrorMessage(
          data.error || "Oops! That's not the secret password. Try again. ♡"
        );
        setShakeTick((n) => n + 1);
      }
    } catch {
      setErrorMessage('Could not verify your password right now. Please try again. ♡');
      setShakeTick((n) => n + 1);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleFirstRunSetup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSettingUp) return;

    setSetupError(null);
    if (setupPassword.length < 4) {
      setSetupError('Please enter at least 4 characters for the entrance password.');
      return;
    }

    setIsSettingUp(true);
    try {
      const response = await fetch('/api/auth/setup', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ password: setupPassword }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        configured?: boolean;
        error?: string;
      };

      if (response.ok && data.configured) {
        setSetupPassword('');
        onPasswordConfigured();
      } else {
        setSetupError(data.error || 'Could not save the entrance password.');
      }
    } catch {
      setSetupError('Unable to reach the server right now. Please try again.');
    } finally {
      setIsSettingUp(false);
    }
  };

  return (
    <motion.section
      key="password-entrance"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(10px)' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Private entrance for Saba"
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden px-4 py-10 sm:px-6"
    >
      {/* Rich Dark Burgundy & Cinematic Black Ambient Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 65% at 50% 35%, rgba(100, 30, 44, 0.52) 0%, rgba(44, 14, 22, 0.85) 45%, rgba(24, 18, 22, 0.99) 85%)',
          }}
        />
        <div
          className="animate-spotlight absolute left-1/2 top-1/3 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(212, 175, 135, 0.16) 0%, rgba(232, 180, 184, 0.06) 48%, transparent 72%)',
          }}
        />
      </div>

      {/* Main Glassmorphism Entrance Card */}
      <motion.div
        key={`card-shake-${shakeTick}`}
        initial={shakeTick > 0 ? { x: 0 } : { opacity: 0, y: 26, scale: 0.96 }}
        animate={
          shakeTick > 0
            ? { x: [0, -9, 9, -6, 6, -3, 3, 0] }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={
          shakeTick > 0
            ? { duration: 0.45, ease: 'easeInOut' }
            : { duration: 1.0, delay: 0.15, ease: [0.16, 1, 0.3, 1] }
        }
        className="cinema-glass relative z-30 w-full max-w-[490px] rounded-[28px] px-7 py-10 text-center sm:px-11 sm:py-12"
      >
        {/* Subtle inner champagne-gold hairline frame */}
        <div className="pointer-events-none absolute inset-3.5 rounded-[20px] border border-[#D4AF87]/14" />

        {/* Animated Golden Padlock Emblem */}
        <div className="relative mx-auto mb-7 flex h-24 w-24 items-center justify-center">
          {/* Expanding golden unlock halo */}
          <motion.div
            aria-hidden="true"
            animate={
              isUnlocked
                ? { scale: [1, 1.65], opacity: [0.6, 0] }
                : { scale: [0.96, 1.06, 0.96], opacity: [0.28, 0.48, 0.28] }
            }
            transition={
              isUnlocked
                ? { duration: 0.85, ease: 'easeOut' }
                : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
            }
            className="pointer-events-none absolute inset-0 rounded-full blur-md"
            style={{
              background:
                'radial-gradient(circle, rgba(212, 175, 135, 0.55) 0%, rgba(100, 30, 44, 0.25) 60%, transparent 78%)',
            }}
          />

          <div
            className={`relative flex h-20 w-20 items-center justify-center rounded-full border transition-colors duration-500 ${
              isUnlocked
                ? 'border-[#EBD2B4] bg-[#641E2C]/85 shadow-[0_0_40px_rgba(212,175,135,0.55)]'
                : 'border-[#D4AF87]/55 bg-[#26121A]/85 shadow-[0_12px_32px_rgba(0,0,0,0.6)]'
            }`}
          >
            {/* Handcrafted SVG Champagne-Gold Lock with Animated Shackle */}
            <svg
              width="38"
              height="42"
              viewBox="0 0 38 42"
              fill="none"
              aria-hidden="true"
              className="overflow-visible"
            >
              <defs>
                <linearGradient id="goldLockMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF4E6" />
                  <stop offset="45%" stopColor="#D4AF87" />
                  <stop offset="100%" stopColor="#9C7546" />
                </linearGradient>
              </defs>

              {/* Animated Lock Shackle */}
              <motion.path
                d="M11 18V12.5C11 8.08 14.58 4.5 19 4.5C23.42 4.5 27 8.08 27 12.5V18"
                stroke="url(#goldLockMetal)"
                strokeWidth="2.8"
                strokeLinecap="round"
                initial={false}
                animate={
                  isUnlocked
                    ? { y: -6.5, rotate: -24, x: -2 }
                    : { y: 0, rotate: 0, x: 0 }
                }
                style={{ originX: '11px', originY: '18px' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* Lock Body */}
              <rect
                x="6.5"
                y="17.5"
                width="25"
                height="19.5"
                rx="5"
                fill="url(#goldLockMetal)"
              />
              <rect
                x="8"
                y="19"
                width="22"
                height="16.5"
                rx="3.8"
                fill="#3D1019"
                fillOpacity="0.22"
              />

              {/* Heart-inspired Keyhole */}
              <circle cx="19" cy="25.5" r="2.4" fill="#2A0B12" />
              <path
                d="M17.8 27.2L17 31.8H21L20.2 27.2H17.8Z"
                fill="#2A0B12"
              />
            </svg>
          </div>
        </div>

        {/* Heading */}
        <h1
          className="font-handwritten mb-3 text-5xl font-normal tracking-wide text-[#FFF4E6] sm:text-6xl"
          style={{ textShadow: '0 4px 24px rgba(212, 175, 135, 0.25)' }}
        >
          For Saba, Only. <span className="text-[#E8B4B8]">♡</span>
        </h1>

        <div className="mx-auto my-5 h-px w-24 bg-gradient-to-r from-transparent via-[#D4AF87]/70 to-transparent" />

        <AnimatePresence mode="wait">
          {!passwordConfigured ? (
            /* One-time first-run owner setup when SITE_PASSWORD is not yet configured in environment */
            <motion.form
              key="owner-setup-form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onSubmit={handleFirstRunSetup}
              className="space-y-5 text-left"
              noValidate
            >
              <div className="rounded-2xl border border-[#D4AF87]/30 bg-[#1B1015]/75 p-4 text-center">
                <div className="mb-1.5 flex items-center justify-center gap-2 text-xs font-medium tracking-[0.1em] text-[#D4AF87] uppercase">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>First-Time Entrance Setup</span>
                </div>
                <p className="font-body text-xs leading-relaxed text-[#FFF4E6]/78">
                  Set the case-sensitive entrance password below for this preview session, or add{' '}
                  <span className="font-medium text-[#EBD2B4]">SITE_PASSWORD</span> in your
                  environment secrets.
                </p>
              </div>

              <div className="relative">
                <label htmlFor="owner-setup-password" className="sr-only">
                  Set entrance password
                </label>
                <input
                  id="owner-setup-password"
                  type={showSetupPassword ? 'text' : 'password'}
                  value={setupPassword}
                  onChange={(e) => {
                    setSetupPassword(e.target.value);
                    setSetupError(null);
                  }}
                  placeholder="Enter case-sensitive entrance password..."
                  autoComplete="new-password"
                  className="font-body w-full rounded-2xl border border-[#D4AF87]/35 bg-[#181014]/80 py-3.5 pl-4 pr-12 text-sm text-[#FFF4E6] placeholder:text-[#FFF4E6]/40 focus:border-[#D4AF87] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowSetupPassword((prev) => !prev)}
                  aria-label={showSetupPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#D4AF87]/80 transition-colors hover:text-[#FFF4E6] focus-visible:outline-2 focus-visible:outline-[#D4AF87]"
                >
                  {showSetupPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {setupError && (
                <p
                  role="alert"
                  className="font-body text-center text-xs text-[#E8B4B8]"
                >
                  {setupError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSettingUp}
                className="group relative inline-flex w-full cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#D4AF87]/75 bg-gradient-to-r from-[#641E2C] via-[#7A2536] to-[#641E2C] px-8 py-3.5 text-sm font-medium tracking-[0.04em] text-[#FFF4E6] shadow-[0_12px_36px_-8px_rgba(212,175,135,0.35)] transition-all duration-300 hover:border-[#EBD2B4] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSettingUp ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#D4AF87]" />
                    <span>Saving Password...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4 text-[#D4AF87]" aria-hidden="true" />
                    <span>Save Entrance Password</span>
                  </>
                )}
              </button>
            </motion.form>
          ) : (
            /* Standard Saba Private Password Entrance */
            <motion.div
              key="saba-unlock-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <p className="font-editorial mx-auto mb-3 max-w-[34ch] text-xl leading-relaxed text-[#FFF4E6]/92 italic sm:text-[23px]">
                &ldquo;Some things are meant for someone special.&rdquo;
              </p>

              <p className="font-body mb-7 text-sm leading-relaxed text-[#E8B4B8]/90 sm:text-[15px]">
                &ldquo;Enter your secret password to discover your surprise.&rdquo;
              </p>

              <form onSubmit={handleUnlockSubmit} className="space-y-4" noValidate>
                <div className="relative">
                  <label htmlFor="saba-secret-password" className="sr-only">
                    Secret password
                  </label>
                  <input
                    id="saba-secret-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMessage(null);
                    }}
                    disabled={isVerifying || isUnlocked}
                    placeholder="Enter your secret password..."
                    autoComplete="current-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    className="font-body w-full rounded-2xl border border-[#D4AF87]/35 bg-[#181014]/80 py-3.5 pl-5 pr-12 text-center text-[15px] tracking-wide text-[#FFF4E6] placeholder:text-[#FFF4E6]/38 transition-colors focus:border-[#D4AF87] focus:outline-none disabled:opacity-65"
                  />

                  {/* Show / Hide Password Button */}
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={isUnlocked}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#D4AF87]/80 transition-colors hover:text-[#FFF4E6] focus-visible:outline-2 focus-visible:outline-[#D4AF87] disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Password Hint */}
                <p className="font-editorial text-[16px] tracking-wide text-[#D4AF87]/88 italic">
                  Hint: &ldquo;Something cute, just like you. ♡&rdquo;
                </p>

                {/* Gentle Error Feedback */}
                <div className="min-h-[24px]">
                  <AnimatePresence mode="wait">
                    {errorMessage && (
                      <motion.p
                        key={errorMessage}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        role="alert"
                        className="font-body text-xs leading-relaxed text-[#E8B4B8] sm:text-[13px]"
                      >
                        {errorMessage}
                      </motion.p>
                    )}
                    {isUnlocked && (
                      <motion.p
                        key="unlocked-msg"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="font-editorial text-lg text-[#EBD2B4] italic"
                      >
                        Welcome in, Saba... ♡
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* Animated Unlock CTA Button */}
                <div className="pt-1">
                  <motion.button
                    type="submit"
                    disabled={isVerifying || isUnlocked}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="group relative inline-flex w-full cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#D4AF87]/75 bg-gradient-to-r from-[#641E2C] via-[#7A2536] to-[#641E2C] px-8 py-3.5 text-sm font-medium tracking-[0.04em] text-[#FFF4E6] shadow-[0_12px_36px_-8px_rgba(212,175,135,0.38)] transition-all duration-300 hover:border-[#EBD2B4] hover:shadow-[0_16px_42px_-6px_rgba(212,175,135,0.52)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] disabled:cursor-not-allowed disabled:opacity-80 whitespace-nowrap shrink-0 sm:py-4 sm:text-[15px]"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#FFF4E6]/18 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                    />
                    {isVerifying ? (
                      <>
                        <Loader2 className="relative z-10 h-4 w-4 animate-spin text-[#D4AF87]" />
                        <span className="relative z-10">Unlocking...</span>
                      </>
                    ) : isUnlocked ? (
                      <span className="relative z-10">Unlocked ♡</span>
                    ) : (
                      <span className="relative z-10">Unlock Your Surprise</span>
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.section>
  );
}
