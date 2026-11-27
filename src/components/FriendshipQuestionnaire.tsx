import React, { useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import { motion } from 'motion/react';
import { Star, Send, Check, AlertCircle, Loader2 } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface FriendshipQuestionnaireProps {
  onSubmittedSuccess: () => void;
  onSessionExpired?: () => void;
}

const FRIENDSHIP_OPTIONS = [
  'Yes, forever! ♡',
  'Of course, always!',
  "Let's make it even stronger.",
  "I'm not sure yet.",
] as const;

const MAX_MESSAGE_LENGTH = 1500;

function getRatingFeedback(rating: number): string {
  if (rating === 10) {
    return "10/10 — My heart is officially full. Thank you for being the kind of friend who makes life brighter.";
  }
  if (rating === 9) {
    return "9/10 — Almost spotless! Saving that last point so I always keep trying to be an even better friend for you.";
  }
  if (rating >= 7) {
    return `${rating}/10 — Truly appreciate your honesty. Tell me below how I can earn the rest of those golden stars!`;
  }
  if (rating >= 4) {
    return `${rating}/10 — Thank you for being real with me, Saba. Your honesty matters way more than a polite score.`;
  }
  return `${rating}/10 — Clearly I have some making up to do! Tell me everything in the note below — I'm listening.`;
}

export function FriendshipQuestionnaire({
  onSubmittedSuccess,
  onSessionExpired,
}: FriendshipQuestionnaireProps) {
  const [friendshipAnswer, setFriendshipAnswer] = useState<string>('');
  const [rating, setRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [personalMessage, setPersonalMessage] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prevents accidental duplicate sends
  const hasSubmittedRef = useRef(false);

  const activePreviewRating = hoverRating ?? rating;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || hasSubmittedRef.current) return;

    setValidationError(null);
    setSubmissionError(null);

    const selectedAnswer = friendshipAnswer.trim();
    const selectedRating = rating;

    if (!selectedAnswer) {
      setValidationError('Please choose an answer for the first question.');
      return;
    }

    if (selectedRating === null || selectedRating < 1 || selectedRating > 10) {
      setValidationError('Please select a friendship rating from 1 to 10.');
      return;
    }

    const trimmedMessage = personalMessage.trim();
    if (!trimmedMessage) {
      setValidationError('Please write a few words from your heart before sending.');
      return;
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim();
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();

    if (
      !serviceId ||
      !templateId ||
      !publicKey ||
      serviceId === 'your_emailjs_service_id' ||
      templateId === 'your_emailjs_template_id' ||
      publicKey === 'your_emailjs_public_key'
    ) {
      setSubmissionError(
        'Email delivery is not configured yet. Please set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY in the environment variables to receive Saba’s message.'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const authCheckResponse = await fetch('/api/private/feedback', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          friendship_answer: selectedAnswer,
          rating: selectedRating,
          message: trimmedMessage,
        }),
      });

      if (authCheckResponse.status === 401) {
        setSubmissionError(
          'Your private session has expired. Please unlock the entrance again to send your message.'
        );
        onSessionExpired?.();
        return;
      }

      if (!authCheckResponse.ok) {
        const authErr = (await authCheckResponse.json().catch(() => ({}))) as {
          error?: string;
        };
        setSubmissionError(
          authErr.error || 'Could not verify your session before sending. Please try again.'
        );
        return;
      }

      const now = new Date();
      const formattedDateTime = new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'full',
        timeStyle: 'short',
      }).format(now);

      const templateParams = {
        friendship_answer: selectedAnswer,
        rating: selectedRating,
        message: trimmedMessage,
        submitted_at: formattedDateTime,
      };

      const response = await emailjs.send(serviceId, templateId, templateParams, {
        publicKey,
      });

      if (response.status === 200) {
        hasSubmittedRef.current = true;
        soundEngine.playGentleChime([523.25, 659.25, 783.99, 1046.5]);
        onSubmittedSuccess();
      } else {
        setSubmissionError(
          'Your message could not be confirmed by the mail server right now. Please try sending again in a moment.'
        );
      }
    } catch (err) {
      const reason =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to reach EmailJS right now.';
      setSubmissionError(
        `Something interrupted delivery (${reason}). Please check your connection and try again.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="before-you-go"
      aria-labelledby="before-you-go-heading"
      className="relative z-20 mx-auto w-full max-w-[820px] px-4 pb-24 pt-12 sm:px-6 sm:pb-32 sm:pt-20"
    >
      {/* Subtle chapter divider */}
      <div className="mb-14 flex items-center justify-center gap-4">
        <div className="h-px w-16 bg-gradient-to-r from-transparent to-[#D4AF87]/55 sm:w-28" />
        <span className="font-editorial text-sm tracking-[0.22em] text-[#D4AF87]/80 uppercase">
          A Keepsake Note
        </span>
        <div className="h-px w-16 bg-gradient-to-l from-transparent to-[#D4AF87]/55 sm:w-28" />
      </div>

      {/* Main Glassmorphism Keepsake Container */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="cinema-glass relative overflow-hidden rounded-[28px] px-6 py-10 sm:px-12 sm:py-14"
      >
        {/* Warm ambient corner glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(212, 175, 135, 0.14) 0%, transparent 70%)',
          }}
        />

        {/* Header */}
        <header className="relative z-10 mb-12 text-center">
          <h2
            id="before-you-go-heading"
            className="font-handwritten text-5xl font-normal text-[#FFF4E6] sm:text-6xl"
          >
            Before You Go, Saba... <span className="text-[#E8B4B8]">♡</span>
          </h2>
          <p className="font-editorial mx-auto mt-3 max-w-[42ch] text-lg text-[#FFF4E6]/78 italic sm:text-xl">
            No pressure, no right or wrong answers — just your honest thoughts for me to keep.
          </p>
        </header>

        <form onSubmit={handleSubmit} noValidate className="relative z-10 space-y-12">
          {/* QUESTION 1 — OUR FRIENDSHIP */}
          <fieldset className="space-y-5">
            <legend className="w-full text-left">
              <span className="font-body block text-xs tracking-[0.16em] text-[#D4AF87]/85 uppercase">
                01 · Our Friendship
              </span>
              <span className="font-editorial mt-2 block text-2xl leading-snug text-[#FFF4E6] sm:text-[28px]">
                &ldquo;Kya tum chahti ho ki hamari dosti hamesha aisi hi bani rahe?&rdquo;
              </span>
            </legend>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {FRIENDSHIP_OPTIONS.map((option) => {
                const isSelected = friendshipAnswer === option;
                return (
                  <motion.button
                    key={option}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      setFriendshipAnswer(option);
                      setValidationError(null);
                    }}
                    aria-pressed={isSelected}
                    className={`group flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF87] ${
                      isSelected
                        ? 'border-[#D4AF87] bg-[#641E2C]/65 text-[#FFF4E6] shadow-[0_10px_28px_-10px_rgba(212,175,135,0.45)]'
                        : 'border-[#D4AF87]/22 bg-[#181216]/55 text-[#FFF4E6]/82 hover:border-[#D4AF87]/55 hover:bg-[#2A141C]/60'
                    }`}
                  >
                    <span className="font-body text-sm font-medium leading-snug sm:text-[15px]">
                      {option}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-[#D4AF87] bg-[#D4AF87] text-[#181216]'
                          : 'border-[#D4AF87]/40 bg-transparent text-transparent group-hover:border-[#D4AF87]/70'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </fieldset>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D4AF87]/20 to-transparent" />

          {/* QUESTION 2 — RATE ME AS YOUR BEST FRIEND */}
          <fieldset className="space-y-5">
            <legend className="w-full text-left">
              <span className="font-body block text-xs tracking-[0.16em] text-[#D4AF87]/85 uppercase">
                02 · Honesty Corner
              </span>
              <span className="font-editorial mt-2 block text-2xl leading-snug text-[#FFF4E6] sm:text-[28px]">
                &ldquo;How would you rate me as your best friend?&rdquo;
              </span>
            </legend>

            {/* Interactive 10-point golden star & numbered buttons */}
            <div
              className="grid grid-cols-5 gap-2.5 sm:grid-cols-10 sm:gap-2"
              onMouseLeave={() => setHoverRating(null)}
            >
              {Array.from({ length: 10 }, (_, idx) => {
                const value = idx + 1;
                const isLit = activePreviewRating !== null && value <= activePreviewRating;
                const isExact = rating === value;

                return (
                  <motion.button
                    key={value}
                    type="button"
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    onMouseEnter={() => setHoverRating(value)}
                    onFocus={() => setHoverRating(value)}
                    onBlur={() => setHoverRating(null)}
                    onClick={() => {
                      setRating(value);
                      setValidationError(null);
                    }}
                    aria-label={`Rate ${value} out of 10`}
                    aria-pressed={isExact}
                    className={`flex min-h-[58px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF87] ${
                      isExact
                        ? 'border-[#EBD2B4] bg-[#641E2C]/80 text-[#FFF4E6] shadow-[0_8px_22px_-6px_rgba(212,175,135,0.5)]'
                        : isLit
                          ? 'border-[#D4AF87]/65 bg-[#461621]/60 text-[#FFF4E6]'
                          : 'border-[#D4AF87]/20 bg-[#181216]/55 text-[#FFF4E6]/65 hover:border-[#D4AF87]/50'
                    }`}
                  >
                    <Star
                      className={`h-4 w-4 transition-colors duration-200 ${
                        isLit
                          ? 'fill-[#D4AF87] text-[#D4AF87]'
                          : 'fill-transparent text-[#D4AF87]/45'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-body text-xs font-medium tabular-nums">
                      {value}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Dynamic heartfelt response to selected rating */}
            <div className="min-h-[48px] pt-1">
              {rating !== null ? (
                <motion.p
                  key={rating}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="font-editorial text-lg leading-relaxed text-[#EBD2B4] italic sm:text-xl"
                >
                  {getRatingFeedback(rating)}
                </motion.p>
              ) : (
                <p className="font-body text-xs text-[#FFF4E6]/50">
                  Tap any star from 1 to 10 — every honest number is welcome.
                </p>
              )}
            </div>
          </fieldset>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D4AF87]/20 to-transparent" />

          {/* QUESTION 3 — WRITE SOMETHING FOR ME */}
          <div className="space-y-4">
            <div>
              <span className="font-body block text-xs tracking-[0.16em] text-[#D4AF87]/85 uppercase">
                03 · Personal Note
              </span>
              <h3 className="font-editorial mt-2 text-2xl font-medium text-[#FFF4E6] sm:text-3xl">
                Something From Your Heart 💌
              </h3>
              <p className="font-body mt-2 max-w-[62ch] text-sm leading-relaxed text-[#FFF4E6]/75">
                &ldquo;Tell me anything you want. A complaint, a suggestion, a beautiful memory, something you like about me, or something you&rsquo;ve never told me before. I&rsquo;d love to hear it.&rdquo;
              </p>
            </div>

            {/* Handwritten-letter-style ruled stationery textarea */}
            <div className="relative overflow-hidden rounded-2xl border border-[#D4AF87]/30 bg-[#1B1117]/80 transition-colors focus-within:border-[#D4AF87]/75">
              <div className="flex items-center justify-between border-b border-[#D4AF87]/15 px-5 py-3">
                <span className="font-handwritten text-2xl text-[#D4AF87]">
                  From Saba
                </span>
                <span className="font-body text-xs tabular-nums text-[#FFF4E6]/55">
                  {personalMessage.length} / {MAX_MESSAGE_LENGTH}
                </span>
              </div>

              <label htmlFor="saba-personal-message" className="sr-only">
                Write your personal message
              </label>
              <textarea
                id="saba-personal-message"
                rows={6}
                maxLength={MAX_MESSAGE_LENGTH}
                value={personalMessage}
                onChange={(e) => {
                  setPersonalMessage(e.target.value);
                  setValidationError(null);
                }}
                placeholder="Dear bestie..."
                className="stationery-lines font-editorial block w-full resize-y bg-transparent px-5 py-4 text-xl text-[#FFF4E6] placeholder:text-[#FFF4E6]/35 placeholder:italic focus:outline-none sm:px-6 sm:text-[22px]"
              />
            </div>
          </div>

          {/* Transparent Delivery Disclosure */}
          <p className="font-body text-center text-xs leading-relaxed text-[#FFF4E6]/62">
            When you click <span className="text-[#EBD2B4]">Send Your Message</span>, your selected answers and personal note will be sent directly to your best friend&rsquo;s email so they can read and keep it.
          </p>

          {/* Validation or Delivery Error Notice */}
          {(validationError || submissionError) && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-[#E8B4B8]/40 bg-[#4A1421]/60 px-4 py-3.5 text-sm text-[#FFF4E6]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#E8B4B8]"
                aria-hidden="true"
              />
              <p className="font-body leading-relaxed">
                {validationError ?? submissionError}
              </p>
            </motion.div>
          )}

          {/* Submit CTA Button */}
          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative inline-flex min-w-[230px] cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#D4AF87]/80 bg-gradient-to-r from-[#641E2C] via-[#7E2839] to-[#641E2C] px-9 py-4 text-sm font-medium tracking-[0.04em] text-[#FFF4E6] shadow-[0_14px_40px_-10px_rgba(212,175,135,0.45)] transition-all duration-300 hover:scale-[1.02] hover:border-[#EBD2B4] hover:shadow-[0_18px_46px_-8px_rgba(212,175,135,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap shrink-0 sm:text-[15px]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#FFF4E6]/18 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              {isSubmitting ? (
                <>
                  <Loader2 className="relative z-10 h-4 w-4 animate-spin text-[#D4AF87]" />
                  <span className="relative z-10">Sending with Care...</span>
                </>
              ) : (
                <>
                  <Send
                    className="relative z-10 h-4 w-4 text-[#D4AF87] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                  <span className="relative z-10">Send Your Message ♡</span>
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </section>
  );
}
