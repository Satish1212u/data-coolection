import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize2, X, RotateCcw, ChevronDown } from 'lucide-react';
import type { PrivateAlbumFrame } from '../types/privateContent';

interface GrandRevealSceneProps {
  albumFrames: PrivateAlbumFrame[];
  isRevealed: boolean;
  onOpenLetter: () => void;
  onReplaySurprise: () => void;
  onScrollToQuestionnaire: () => void;
}

export function GrandRevealScene({
  albumFrames,
  isRevealed,
  onOpenLetter,
  onReplaySurprise,
  onScrollToQuestionnaire,
}: GrandRevealSceneProps) {
  const imageWrapRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);
  const [activeFrameIndex, setActiveFrameIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const activeFrame = albumFrames[activeFrameIndex] ?? albumFrames[0];

  useEffect(() => {
    if (!isRevealed) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    if (imageWrapRef.current) {
      gsap.fromTo(
        imageWrapRef.current,
        { scale: 1.045, opacity: 0.92 },
        { scale: 1, opacity: 1, duration: 2.6, ease: 'power2.out' }
      );
    }

    if (captionRef.current) {
      gsap.fromTo(
        captionRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1.2, delay: 0.7, ease: 'power3.out' }
      );
    }
  }, [isRevealed]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isLightboxOpen]);

  return (
    <section
      id="memories-showcase"
      aria-label="Cinematic photo album reveal for Saba"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-3 pb-16 pt-16 sm:px-6 md:px-10 lg:pt-20"
    >
      {/* Subtle warm theatre stage ambient glow behind the 16:9 album */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[520px] w-[90vw] max-w-[1040px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(212, 175, 135, 0.14) 0%, rgba(100, 30, 44, 0.18) 46%, transparent 74%)',
        }}
      />

      {/* Primary Focal Anchor: Exact 16:9 Uncropped Cinematic Photo Album */}
      <div className="relative z-20 mx-auto w-full max-w-[1160px]">
        <div
          ref={imageWrapRef}
          className="group relative overflow-hidden rounded-[20px] border border-[#D4AF87]/35 bg-[#120C10] shadow-[0_32px_95px_-20px_rgba(0,0,0,0.92),0_0_60px_-18px_rgba(212,175,135,0.22)] sm:rounded-[26px]"
        >
          {/* Preserves exact 16:9 ratio on both mobile and desktop with zero aggressive cropping */}
          <div className="relative aspect-video w-full overflow-hidden bg-[#181216]">
            <AnimatePresence mode="wait">
              {!failedSrcs[activeFrame.src] ? (
                <motion.img
                  key={activeFrame.src}
                  src={activeFrame.src}
                  alt={activeFrame.alt}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  onError={() =>
                    setFailedSrcs((prev) => ({ ...prev, [activeFrame.src]: true }))
                  }
                  initial={{ opacity: 0, scale: 1.015 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#641E2C]/60 to-[#181216] p-8 text-center">
                  <span className="font-handwritten text-5xl text-[#D4AF87]">
                    My Moments ♡
                  </span>
                  <span className="font-body mt-2 text-xs text-[#FFF4E6]/70">
                    Saba&rsquo;s Photo Album
                  </span>
                </div>
              )}
            </AnimatePresence>

            {/* Quiet full-screen expand button in top-right corner (never covers faces) */}
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              aria-label="View album image in full screen"
              className="absolute right-3 top-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D4AF87]/40 bg-[#181216]/70 text-[#FFF4E6] opacity-85 backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#D4AF87] hover:bg-[#641E2C]/85 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF87] sm:right-4 sm:top-4"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Quiet dual-album switcher so Saba can admire both uploaded 16:9 collages */}
        <div className="mt-4 flex items-center justify-center gap-4 text-xs tracking-wide text-[#FFF4E6]/65">
          {albumFrames.map((frame, index) => (
            <button
              key={frame.id}
              type="button"
              onClick={() => setActiveFrameIndex(index)}
              className={`cursor-pointer border-b pb-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] whitespace-nowrap shrink-0 ${
                activeFrameIndex === index
                  ? 'border-[#D4AF87] text-[#FFF4E6]'
                  : 'border-transparent text-[#FFF4E6]/50 hover:text-[#FFF4E6]/85'
              }`}
            >
              {frame.label}
            </button>
          ))}
        </div>
      </div>

      {/* Separate Lower Editorial Dedication Overlay (Never overlaps her face) */}
      <div
        ref={captionRef}
        className="relative z-20 mx-auto mt-8 w-full max-w-2xl px-2 text-center sm:mt-11"
      >
        <h1 className="font-editorial text-balance text-3xl font-medium tracking-wide text-[#FFF4E6] sm:text-5xl">
          Best Friends. Forever &amp; Always.{' '}
          <span className="text-[#E8B4B8]">♡</span>
        </h1>

        <div className="mx-auto my-5 h-px w-24 bg-gradient-to-r from-transparent via-[#D4AF87]/70 to-transparent" />

        <p className="font-editorial mx-auto max-w-[46ch] text-xl leading-relaxed text-[#FFF4E6]/88 italic sm:text-2xl">
          &ldquo;Life may change, time may pass, and distances may grow. But some friendships will always remain special.&rdquo;
        </p>

        <p className="font-body mt-5 text-sm font-medium tracking-[0.04em] text-[#D4AF87] sm:text-[15px]">
          This little corner of the internet is just for you, Saba.
        </p>

        {/* Action controls: Primary Message CTA + Replay */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onOpenLetter}
            className="group relative inline-flex cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#D4AF87]/75 bg-gradient-to-r from-[#641E2C] via-[#7A2536] to-[#641E2C] px-8 py-3.5 text-sm font-medium tracking-[0.04em] text-[#FFF4E6] shadow-[0_14px_38px_-10px_rgba(212,175,135,0.4)] transition-all duration-300 hover:scale-[1.02] hover:border-[#EBD2B4] hover:shadow-[0_18px_46px_-8px_rgba(212,175,135,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] active:scale-[0.98] whitespace-nowrap shrink-0 sm:px-9 sm:py-4 sm:text-[15px]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#FFF4E6]/18 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            <span className="relative z-10">A Message for You 💌</span>
          </button>

          <button
            type="button"
            onClick={onReplaySurprise}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D4AF87]/30 bg-[#23151B]/65 px-6 py-3.5 text-sm font-medium text-[#FFF4E6]/85 backdrop-blur-md transition-all duration-200 hover:border-[#D4AF87]/70 hover:bg-[#3A1923]/75 hover:text-[#FFF4E6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] whitespace-nowrap shrink-0 sm:py-4"
          >
            <RotateCcw className="h-4 w-4 text-[#D4AF87]" aria-hidden="true" />
            <span>Replay Surprise</span>
          </button>
        </div>

        {/* Gentle cue to continue down to Section 10 */}
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={onScrollToQuestionnaire}
            className="group inline-flex cursor-pointer flex-col items-center gap-1.5 text-xs tracking-[0.12em] text-[#E8B4B8]/80 transition-colors hover:text-[#FFF4E6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87]"
          >
            <span className="font-handwritten text-2xl tracking-normal text-[#D4AF87] transition-colors group-hover:text-[#FFF4E6]">
              Before You Go, Saba... ♡
            </span>
            <ChevronDown
              className="h-4 w-4 animate-bounce text-[#D4AF87]/80"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Fullscreen Unobstructed Lightbox Viewer */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIsLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D080B]/95 p-4 backdrop-blur-xl sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Full screen album photo"
          >
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close full screen view"
              className="absolute right-5 top-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D4AF87]/40 bg-[#181216]/85 text-[#FFF4E6] transition-colors hover:border-[#D4AF87] hover:bg-[#641E2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF87]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              src={activeFrame.src}
              alt={activeFrame.alt}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[96vw] rounded-xl border border-[#D4AF87]/35 object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
