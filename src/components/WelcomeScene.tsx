import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface WelcomeSceneProps {
  portraitUrl: string;
  backdropUrl: string;
  onDiscover: () => void;
}

export function WelcomeScene({
  portraitUrl,
  backdropUrl,
  onDiscover,
}: WelcomeSceneProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <motion.section
      key="welcome-scene"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden px-4 py-10 sm:px-6"
      aria-label="Welcome surprise for Saba"
    >
      {/* Full-screen softly blurred cinematic backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={backdropUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full scale-110 object-cover opacity-30 blur-2xl"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(100, 30, 44, 0.42) 0%, rgba(24, 18, 22, 0.88) 58%, rgba(24, 18, 22, 0.97) 100%)',
          }}
        />
        {/* Subtle warm ambient spotlight */}
        <div
          className="animate-spotlight absolute left-1/2 top-1/4 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(212, 175, 135, 0.16) 0%, rgba(232, 180, 184, 0.06) 45%, transparent 72%)',
          }}
        />
      </div>

      {/* Glassmorphism personalized welcome card */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.05, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="cinema-glass relative z-30 w-full max-w-[500px] rounded-[28px] px-7 py-10 text-center sm:px-11 sm:py-12"
      >
        {/* Subtle inner corner filigree lines */}
        <div className="pointer-events-none absolute inset-3.5 rounded-[20px] border border-[#D4AF87]/12" />

        {/* Floating circular portrait with softly animated golden border */}
        <div className="animate-gentle-float relative mx-auto mb-7 h-44 w-44 sm:h-52 sm:w-52">
          {/* Soft warm halo glow */}
          <div
            className="pointer-events-none absolute -inset-3 rounded-full blur-xl"
            style={{
              background:
                'radial-gradient(circle, rgba(212, 175, 135, 0.35) 0%, rgba(232, 180, 184, 0.14) 55%, transparent 75%)',
            }}
          />

          {/* Animated rotating champagne-gold border */}
          <div
            className="animate-golden-ring absolute -inset-[3px] rounded-full p-[2.5px]"
            style={{
              background:
                'conic-gradient(from 0deg, #D4AF87 0%, #FFF4E6 22%, #641E2C 45%, #E8B4B8 68%, #D4AF87 100%)',
            }}
          >
            <div className="h-full w-full rounded-full bg-[#181216]" />
          </div>

          {/* Exact circular DP image (unmodified, aspect-square, uncropped features) */}
          <div className="relative h-full w-full overflow-hidden rounded-full border border-[#D4AF87]/50 bg-[#23151B] shadow-2xl">
            {!imageFailed ? (
              <img
                src={portraitUrl}
                alt="Portrait collage of Saba"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#641E2C] to-[#181216] text-[#FFF4E6]">
                <span className="font-handwritten text-5xl text-[#D4AF87]">Saba</span>
              </div>
            )}
          </div>
        </div>

        {/* Personalized greeting */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.45 }}
          className="font-handwritten mb-4 text-5xl font-normal tracking-wide text-[#FFF4E6] sm:text-6xl"
          style={{ textShadow: '0 4px 24px rgba(212, 175, 135, 0.25)' }}
        >
          Hey, Saba! <span className="text-[#E8B4B8]">♡</span>
        </motion.h1>

        {/* Subtle golden hairline divider */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.6 }}
          className="mx-auto mb-6 h-px w-24 bg-gradient-to-r from-transparent via-[#D4AF87]/70 to-transparent"
        />

        {/* Emotional dedication copy */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.65 }}
          className="font-editorial mx-auto mb-4 max-w-[36ch] text-xl leading-relaxed text-[#FFF4E6]/92 italic sm:text-[23px]"
        >
          &ldquo;Some people make ordinary moments extraordinary. And for me, you&rsquo;re one of those people.&rdquo;
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.82 }}
          className="font-body mb-9 text-sm tracking-wide text-[#E8B4B8]/90 sm:text-[15px]"
        >
          &ldquo;I have a little surprise for you...&rdquo;
        </motion.p>

        {/* Primary animated CTA button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.98 }}
        >
          <button
            type="button"
            onClick={onDiscover}
            className="group relative inline-flex cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-full border border-[#D4AF87]/70 bg-gradient-to-r from-[#641E2C] via-[#7A2536] to-[#641E2C] px-8 py-3.5 text-sm font-medium tracking-[0.04em] text-[#FFF4E6] shadow-[0_12px_36px_-8px_rgba(212,175,135,0.35)] transition-all duration-300 hover:scale-[1.02] hover:border-[#EBD2B4] hover:shadow-[0_16px_42px_-6px_rgba(212,175,135,0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] active:scale-[0.98] whitespace-nowrap shrink-0 sm:px-9 sm:py-4 sm:text-[15px]"
          >
            {/* Subtle sheen sweep on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#FFF4E6]/18 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            <span className="relative z-10">Discover Your Surprise</span>
            <ArrowRight
              className="relative z-10 h-4 w-4 text-[#D4AF87] transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
