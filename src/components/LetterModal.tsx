import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowDown } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import type { PrivateLetterContent } from '../types/privateContent';

interface LetterModalProps {
  letter: PrivateLetterContent;
  isOpen: boolean;
  onClose: () => void;
  onContinueToQuestionnaire: () => void;
}

export function LetterModal({
  letter,
  isOpen,
  onClose,
  onContinueToQuestionnaire,
}: LetterModalProps) {
  const [envelopeStage, setEnvelopeStage] = useState<'sealed' | 'opening' | 'letter'>('sealed');

  useEffect(() => {
    if (isOpen) {
      setEnvelopeStage('sealed');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handleOpenSeal = () => {
    if (envelopeStage !== 'sealed') return;
    soundEngine.playGentleChime([440, 554.37, 659.25]);
    setEnvelopeStage('opening');
    window.setTimeout(() => {
      setEnvelopeStage('letter');
    }, 900);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="letter-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10090D]/88 p-4 backdrop-blur-xl sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="A personal friendship letter for Saba"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close letter"
            className="fixed right-4 top-4 z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D4AF87]/40 bg-[#181216]/85 text-[#FFF4E6] transition-colors hover:border-[#D4AF87] hover:bg-[#641E2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF87] sm:right-6 sm:top-6"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto flex w-full max-w-[580px] flex-col items-center justify-center"
          >
            <AnimatePresence mode="wait">
              {envelopeStage !== 'letter' ? (
                /* Handcrafted Interactive Burgundy & Gold Envelope */
                <motion.div
                  key="envelope-view"
                  initial={{ opacity: 0, scale: 0.9, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -20 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="flex w-full max-w-[440px] flex-col items-center text-center"
                >
                  <p className="font-handwritten mb-6 text-4xl text-[#D4AF87]">
                    For You, Saba
                  </p>

                  {/* 3D Perspective Envelope Body */}
                  <button
                    type="button"
                    onClick={handleOpenSeal}
                    aria-label="Break the wax seal to open Saba's friendship letter"
                    className="group relative h-[265px] w-full cursor-pointer [perspective:1200px] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#D4AF87] sm:h-[290px]"
                  >
                    {/* Back Envelope Base */}
                    <div className="relative h-full w-full overflow-hidden rounded-[18px] border border-[#D4AF87]/45 bg-gradient-to-b from-[#4F1521] to-[#3B0F18] shadow-[0_28px_70px_rgba(0,0,0,0.85)]">
                      {/* Rising Parchment Letter Preview */}
                      <motion.div
                        initial={{ y: 26 }}
                        animate={{
                          y: envelopeStage === 'opening' ? -105 : 26,
                        }}
                        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="letter-parchment absolute inset-x-5 top-5 h-[220px] rounded-xl border border-[#D4AF87]/50 px-6 py-5 text-left"
                      >
                        <p className="font-handwritten text-2xl text-[#641E2C]">
                          {letter.salutation}
                        </p>
                        <div className="mt-3 space-y-2.5 opacity-45">
                          <div className="h-1.5 w-11/12 rounded bg-[#641E2C]/35" />
                          <div className="h-1.5 w-9/12 rounded bg-[#641E2C]/30" />
                          <div className="h-1.5 w-10/12 rounded bg-[#641E2C]/25" />
                        </div>
                      </motion.div>

                      {/* Left & Right Envelope Inner Folds */}
                      <svg
                        viewBox="0 0 440 290"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                        aria-hidden="true"
                      >
                        <polygon points="0,0 220,152 0,290" fill="#5D1B28" />
                        <polygon points="440,0 220,152 440,290" fill="#531723" />
                        <polygon points="0,290 220,136 440,290" fill="#641E2C" />
                        <polyline
                          points="0,290 220,136 440,290"
                          fill="none"
                          stroke="#D4AF87"
                          strokeOpacity="0.4"
                          strokeWidth="1.5"
                        />
                      </svg>
                    </div>

                    {/* Top Animated Triangular Flap */}
                    <motion.div
                      initial={{ rotateX: 0 }}
                      animate={{
                        rotateX: envelopeStage === 'opening' ? -175 : 0,
                      }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: 'top center' }}
                      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[160px]"
                    >
                      <svg
                        viewBox="0 0 440 160"
                        preserveAspectRatio="none"
                        className="h-full w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
                        aria-hidden="true"
                      >
                        <polygon points="0,0 440,0 220,152" fill="#6E2231" />
                        <polyline
                          points="0,0 220,152 440,0"
                          fill="none"
                          stroke="#D4AF87"
                          strokeOpacity="0.6"
                          strokeWidth="2"
                        />
                      </svg>
                    </motion.div>

                    {/* Embossed Champagne-Gold Wax Seal */}
                    <motion.div
                      animate={{
                        scale: envelopeStage === 'opening' ? 0.4 : 1,
                        opacity: envelopeStage === 'opening' ? 0 : 1,
                      }}
                      transition={{ duration: 0.3 }}
                      className="absolute left-1/2 top-[146px] z-30 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#F5E1C3]/75 bg-gradient-to-br from-[#EBD2B4] via-[#C69C6D] to-[#8C6436] shadow-[0_8px_24px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-110"
                    >
                      <span className="font-editorial text-lg font-semibold tracking-wider text-[#3D1019]">
                        S ♡
                      </span>
                    </motion.div>
                  </button>

                  <p className="font-body mt-7 text-xs tracking-[0.12em] text-[#E8B4B8]/90 uppercase">
                    Tap the wax seal to read your letter
                  </p>
                </motion.div>
              ) : (
                /* Open Warm Ivory Parchment Friendship Letter */
                <motion.article
                  key="open-letter"
                  initial={{ opacity: 0, y: 36, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 18, scale: 0.96 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="letter-parchment relative w-full rounded-[22px] border border-[#D4AF87]/65 px-7 py-9 sm:px-12 sm:py-12"
                >
                  {/* Delicate inner frame border */}
                  <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#641E2C]/15" />

                  <div className="relative z-10">
                    <h2 className="font-handwritten mb-6 text-4xl text-[#641E2C] sm:text-5xl">
                      {letter.salutation}
                    </h2>

                    <div className="font-editorial space-y-4 text-[18px] leading-[1.7] text-[#2F1A20] sm:text-[20px]">
                      {letter.paragraphs.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>

                    <div className="mt-7 border-t border-[#641E2C]/15 pt-5">
                      <p className="font-handwritten text-3xl font-semibold text-[#641E2C] sm:text-4xl">
                        {letter.closing}
                      </p>
                    </div>

                    {/* Footer actions inside letter */}
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer text-xs font-medium tracking-[0.08em] text-[#641E2C]/75 underline-offset-4 transition-colors hover:text-[#641E2C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#641E2C]"
                      >
                        Back to Memories
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onContinueToQuestionnaire();
                        }}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#641E2C] px-5 py-2.5 text-xs font-medium tracking-[0.05em] text-[#FFF4E6] shadow-md transition-all duration-200 hover:bg-[#7A2536] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#641E2C] whitespace-nowrap shrink-0"
                      >
                        <span>Before You Go, Saba...</span>
                        <ArrowDown className="h-3.5 w-3.5 text-[#D4AF87]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
