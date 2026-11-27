import { motion } from 'motion/react';
import { RotateCcw, Image } from 'lucide-react';

interface ThankYouCelebrationProps {
  onReliveMemories: () => void;
  onReplaySurprise: () => void;
}

export function ThankYouCelebration({
  onReliveMemories,
  onReplaySurprise,
}: ThankYouCelebrationProps) {
  return (
    <motion.section
      key="thank-you-scene"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Thank you celebration for Saba"
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden px-4 py-16 sm:px-6"
    >
      {/* Warm celebratory radial ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 42%, rgba(100, 30, 44, 0.42) 0%, rgba(212, 175, 135, 0.08) 42%, rgba(24, 18, 22, 0.98) 82%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.0, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="cinema-glass relative z-30 w-full max-w-[660px] rounded-[28px] px-7 py-12 text-center sm:px-14 sm:py-16"
      >
        <div className="pointer-events-none absolute inset-3.5 rounded-[20px] border border-[#D4AF87]/15" />

        {/* Subtle golden emblem */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF87]/60 bg-[#641E2C]/65 text-2xl text-[#EBD2B4] shadow-[0_0_32px_rgba(212,175,135,0.3)]"
          aria-hidden="true"
        >
          ♡
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.4 }}
          className="font-handwritten text-5xl font-normal text-[#FFF4E6] sm:text-7xl"
          style={{ textShadow: '0 6px 28px rgba(212, 175, 135, 0.25)' }}
        >
          Thank You, Saba! <span className="text-[#E8B4B8]">♡</span>
        </motion.h1>

        <div className="mx-auto my-6 h-px w-24 bg-gradient-to-r from-transparent via-[#D4AF87]/75 to-transparent" />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.55 }}
          className="font-editorial mx-auto max-w-[44ch] text-xl leading-relaxed text-[#FFF4E6]/90 italic sm:text-2xl"
        >
          &ldquo;Whatever your answers are, I&rsquo;m glad to have you as my friend. Your honesty means more to me than a perfect rating.&rdquo;
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.72 }}
          className="font-editorial mx-auto mt-6 max-w-[40ch] text-lg font-medium tracking-wide text-[#D4AF87] sm:text-xl"
        >
          Some friendships deserve their own little universe. This one is ours.
        </motion.p>

        {/* Two requested final action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={onReliveMemories}
            className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#D4AF87]/75 bg-gradient-to-r from-[#641E2C] via-[#7A2536] to-[#641E2C] px-7 py-3.5 text-sm font-medium tracking-[0.04em] text-[#FFF4E6] shadow-[0_12px_34px_-10px_rgba(212,175,135,0.4)] transition-all duration-200 hover:scale-[1.02] hover:border-[#EBD2B4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] whitespace-nowrap shrink-0"
          >
            <Image className="h-4 w-4 text-[#D4AF87]" aria-hidden="true" />
            <span>Relive the Memories</span>
          </button>

          <button
            type="button"
            onClick={onReplaySurprise}
            className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#D4AF87]/35 bg-[#23151B]/70 px-7 py-3.5 text-sm font-medium tracking-[0.04em] text-[#FFF4E6]/90 transition-all duration-200 hover:border-[#D4AF87]/75 hover:bg-[#3A1923]/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 text-[#D4AF87]" aria-hidden="true" />
            <span>Replay the Surprise</span>
          </button>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
