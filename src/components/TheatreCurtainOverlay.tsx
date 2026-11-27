import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronDown } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface TheatreCurtainOverlayProps {
  onRevealStart: () => void;
  onRevealComplete: () => void;
}

const PULL_THRESHOLD = 125;
const MAX_PULL_DISTANCE = 195;

export function TheatreCurtainOverlay({
  onRevealStart,
  onRevealComplete,
}: TheatreCurtainOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftCurtainRef = useRef<HTMLDivElement | null>(null);
  const rightCurtainRef = useRef<HTMLDivElement | null>(null);
  const valanceRef = useRef<HTMLDivElement | null>(null);
  const ropeGroupRef = useRef<HTMLDivElement | null>(null);
  const ropeShadowRef = useRef<SVGLineElement | null>(null);
  const ropeCordRef = useRef<SVGLineElement | null>(null);
  const ropeBraidRef = useRef<SVGLineElement | null>(null);
  const tasselGroupRef = useRef<HTMLDivElement | null>(null);
  const centerPromptRef = useRef<HTMLDivElement | null>(null);
  const lightBloomRef = useRef<HTMLDivElement | null>(null);
  const seamGlowRef = useRef<HTMLDivElement | null>(null);

  const isDraggingRef = useRef(false);
  const startYRef = useRef(0);
  const pullDistanceRef = useRef(0);
  const hasTriggeredRef = useRef(false);

  const [pullProgress, setPullProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && containerRef.current) {
      gsap.fromTo(
        centerPromptRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 1.0, delay: 0.25, ease: 'power3.out' }
      );
      gsap.fromTo(
        ropeGroupRef.current,
        { y: -40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.05, delay: 0.35, ease: 'power3.out' }
      );
    }
  }, []);

  const updatePullVisuals = (distance: number) => {
    const clamped = Math.max(0, Math.min(distance, MAX_PULL_DISTANCE));
    // Soft rubber-band resistance after threshold
    const easedPull =
      clamped <= PULL_THRESHOLD
        ? clamped
        : PULL_THRESHOLD + (clamped - PULL_THRESHOLD) * 0.42;

    const progress = Math.min(1, easedPull / PULL_THRESHOLD);
    pullDistanceRef.current = easedPull;
    setPullProgress(progress);

    // Move tassel down and stretch braided rope smoothly
    const nextY2 = String(220 + easedPull);
    if (tasselGroupRef.current) {
      gsap.set(tasselGroupRef.current, { y: easedPull });
    }
    if (ropeShadowRef.current) {
      ropeShadowRef.current.setAttribute('y2', nextY2);
    }
    if (ropeCordRef.current) {
      ropeCordRef.current.setAttribute('y2', nextY2);
    }
    if (ropeBraidRef.current) {
      ropeBraidRef.current.setAttribute('y2', nextY2);
    }

    // Tactile feedback: subtly part the velvet curtains a tiny sliver as tension builds
    const previewShift = progress * 24;
    if (leftCurtainRef.current && rightCurtainRef.current) {
      gsap.set(leftCurtainRef.current, { x: -previewShift });
      gsap.set(rightCurtainRef.current, { x: previewShift });
    }
    if (seamGlowRef.current) {
      gsap.set(seamGlowRef.current, {
        opacity: progress * 0.85,
        scaleX: 0.4 + progress * 1.4,
      });
    }
  };

  const triggerCurtainOpen = () => {
    if (hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    isDraggingRef.current = false;
    setIsDragging(false);
    setIsOpening(true);
    setPullProgress(1);

    soundEngine.startAmbientMusic();
    soundEngine.playCurtainRevealSound();
    onRevealStart();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.5,
        onComplete: onRevealComplete,
      });
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onRevealComplete();
      },
    });

    // 1. Fade prompt text smoothly
    tl.to(
      centerPromptRef.current,
      {
        opacity: 0,
        y: -16,
        duration: 0.45,
        ease: 'power2.in',
      },
      0
    );

    // 2. Retract golden rope upward smoothly
    tl.to(
      ropeGroupRef.current,
      {
        y: -240,
        opacity: 0,
        duration: 0.9,
        ease: 'power2.inOut',
      },
      0.08
    );

    // 3. Brief warm golden light bloom across the stage
    tl.fromTo(
      lightBloomRef.current,
      { opacity: 0, scale: 0.85 },
      { opacity: 0.85, scale: 1.15, duration: 0.85, ease: 'power2.out' },
      0.18
    ).to(
      lightBloomRef.current,
      { opacity: 0, duration: 1.4, ease: 'power2.inOut' },
      1.05
    );

    // 4. Seam glow expands briefly then fades
    tl.to(
      seamGlowRef.current,
      {
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
      },
      0.45
    );

    // 5. Realistic heavy velvet curtain parting with fabric billow (skew & subtle gather)
    tl.to(
      leftCurtainRef.current,
      {
        xPercent: -104,
        skewX: -3.2,
        scaleX: 0.92,
        duration: 2.35,
        ease: 'power3.inOut',
      },
      0.18
    );

    tl.to(
      rightCurtainRef.current,
      {
        xPercent: 104,
        skewX: 3.2,
        scaleX: 0.92,
        duration: 2.35,
        ease: 'power3.inOut',
      },
      0.18
    );

    // 6. Lift top proscenium valance out of view
    tl.to(
      valanceRef.current,
      {
        yPercent: -115,
        duration: 1.5,
        ease: 'power3.inOut',
      },
      1.05
    );

    // 7. Dissolve overlay wrapper cleanly
    tl.to(
      containerRef.current,
      {
        opacity: 0,
        duration: 0.45,
        ease: 'power1.out',
      },
      2.2
    );
  };

  const handleSimulatedPullAndOpen = () => {
    if (hasTriggeredRef.current) return;
    // Animate the rope pulling down first so click/keyboard feels physical too
    const proxy = { dist: pullDistanceRef.current };
    gsap.to(proxy, {
      dist: PULL_THRESHOLD + 12,
      duration: 0.55,
      ease: 'power2.inOut',
      onUpdate: () => updatePullVisuals(proxy.dist),
      onComplete: () => triggerCurtainOpen(),
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (hasTriggeredRef.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    startYRef.current = e.clientY - pullDistanceRef.current;
    setIsDragging(true);
    gsap.killTweensOf(tasselGroupRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || hasTriggeredRef.current) return;
    const deltaY = e.clientY - startYRef.current;
    updatePullVisuals(deltaY);

    if (pullDistanceRef.current >= PULL_THRESHOLD) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer already released
      }
      triggerCurtainOpen();
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || hasTriggeredRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    // If user simply tapped/clicked the rope quickly (< 12px drag), treat as accessible click-to-open
    if (pullDistanceRef.current < 12) {
      handleSimulatedPullAndOpen();
      return;
    }

    // Otherwise elastic spring-back with realistic bounce
    const proxy = { dist: pullDistanceRef.current };
    gsap.to(proxy, {
      dist: 0,
      duration: 0.95,
      ease: 'elastic.out(1.05, 0.38)',
      onUpdate: () => updatePullVisuals(proxy.dist),
    });
  };

  const handleRopeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSimulatedPullAndOpen();
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-40 overflow-hidden select-none"
      aria-label="Interactive velvet theatre curtains"
    >
      {/* Warm golden light leaking behind the curtains during pull */}
      <div
        ref={seamGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-24 -translate-x-1/2 opacity-0 blur-2xl"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(212, 175, 135, 0.85) 50%, transparent 100%)',
        }}
      />

      {/* Left Burgundy Velvet Curtain */}
      <div
        ref={leftCurtainRef}
        className="velvet-curtain-left absolute inset-y-0 left-0 z-20 w-[50.8%] origin-top-left will-change-transform"
      >
        <div className="velvet-grain pointer-events-none absolute inset-0" />
        {/* Inner ornate gold trim border */}
        <div className="gold-trim-vertical pointer-events-none absolute inset-y-0 right-0 w-[5px] sm:w-[7px]" />
        <div className="pointer-events-none absolute inset-y-0 right-[11px] w-[1.5px] bg-[#D4AF87]/45 sm:right-[15px]" />
        {/* Bottom golden embroidered hem */}
        <div className="gold-trim-horizontal pointer-events-none absolute inset-x-0 bottom-0 h-[5px]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-[11px] h-[1px] bg-[#D4AF87]/35" />
      </div>

      {/* Right Burgundy Velvet Curtain */}
      <div
        ref={rightCurtainRef}
        className="velvet-curtain-right absolute inset-y-0 right-0 z-20 w-[50.8%] origin-top-right will-change-transform"
      >
        <div className="velvet-grain pointer-events-none absolute inset-0" />
        {/* Inner ornate gold trim border */}
        <div className="gold-trim-vertical pointer-events-none absolute inset-y-0 left-0 w-[5px] sm:w-[7px]" />
        <div className="pointer-events-none absolute inset-y-0 left-[11px] w-[1.5px] bg-[#D4AF87]/45 sm:left-[15px]" />
        {/* Bottom golden embroidered hem */}
        <div className="gold-trim-horizontal pointer-events-none absolute inset-x-0 bottom-0 h-[5px]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-[11px] h-[1px] bg-[#D4AF87]/35" />
      </div>

      {/* Overhead Stage Valance Drape */}
      <div
        ref={valanceRef}
        aria-hidden="true"
        className="theatre-valance pointer-events-none absolute inset-x-0 top-0 z-30 h-14 sm:h-20"
      >
        <div className="velvet-grain absolute inset-0 opacity-70" />
        <div className="gold-trim-horizontal absolute inset-x-0 bottom-0 h-[4px]" />
        <div className="absolute inset-x-0 bottom-[8px] h-[1px] bg-[#D4AF87]/40" />
      </div>

      {/* Warm Overhead Theatrical Spotlights */}
      <div
        aria-hidden="true"
        className="animate-spotlight pointer-events-none absolute inset-0 z-30"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 8%, rgba(255, 244, 230, 0.16) 0%, rgba(212, 175, 135, 0.08) 38%, rgba(24, 18, 22, 0.55) 85%)',
        }}
      />

      {/* Warm Golden Light Transition Bloom on Open */}
      <div
        ref={lightBloomRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 opacity-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255, 244, 230, 0.65) 0%, rgba(212, 175, 135, 0.35) 36%, transparent 72%)',
        }}
      />

      {/* Center Theatrical Invitation Copy */}
      <div
        ref={centerPromptRef}
        className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-6 pr-20 text-center sm:px-10"
      >
        <p className="font-handwritten mb-2 text-3xl text-[#D4AF87] sm:text-4xl">
          For Saba
        </p>
        <h2
          className="font-editorial max-w-[18ch] text-balance text-4xl font-medium tracking-wide text-[#FFF4E6] sm:text-6xl"
          style={{ textShadow: '0 8px 34px rgba(0, 0, 0, 0.8)' }}
        >
          A Little Surprise, Just for You.
        </h2>

        <div className="my-5 h-px w-24 bg-gradient-to-r from-transparent via-[#D4AF87]/75 to-transparent" />

        <p
          className="font-body max-w-md text-sm tracking-wide text-[#FFF4E6]/85 sm:text-base"
          style={{ textShadow: '0 2px 16px rgba(0, 0, 0, 0.85)' }}
        >
          {pullProgress > 0.65
            ? 'Almost there — keep pulling gently...'
            : pullProgress > 0.15
              ? 'Feel the curtains parting...'
              : 'Pull the golden rope to reveal your surprise.'}
        </p>

        {/* Accessible non-drag click/keyboard fallback */}
        <button
          type="button"
          onClick={handleSimulatedPullAndOpen}
          disabled={isOpening}
          className="pointer-events-auto mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D4AF87]/40 bg-[#181216]/55 px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-[#FFF4E6]/90 backdrop-blur-md transition-all duration-200 hover:border-[#D4AF87] hover:bg-[#641E2C]/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] whitespace-nowrap shrink-0"
        >
          <span>Or tap here to open the curtains</span>
        </button>
      </div>

      {/* Interactive Hanging Golden Rope & Tassel on the Right Side */}
      <div
        ref={ropeGroupRef}
        className="absolute right-4 top-0 z-40 flex flex-col items-center sm:right-12 md:right-20"
      >
        <div className={isDragging || isOpening ? '' : 'animate-rope-sway'}>
          {/* Braided Golden Rope Cord SVG */}
          <svg
            width="64"
            height="460"
            viewBox="0 0 64 460"
            className="pointer-events-none overflow-visible drop-shadow-[0_12px_18px_rgba(0,0,0,0.7)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="goldRopeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#856134" />
                <stop offset="35%" stopColor="#EBD2B4" />
                <stop offset="65%" stopColor="#D4AF87" />
                <stop offset="100%" stopColor="#704F27" />
              </linearGradient>
              <pattern
                id="braidPattern"
                width="10"
                height="14"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 0 0 L 10 7 L 0 14"
                  fill="none"
                  stroke="#5F411E"
                  strokeWidth="1.6"
                  strokeOpacity="0.55"
                />
              </pattern>
            </defs>

            {/* Rope shadow */}
            <line
              ref={ropeShadowRef}
              x1="34"
              y1="0"
              x2="34"
              y2="220"
              stroke="rgba(0,0,0,0.45)"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Main golden braided cord */}
            <line
              ref={ropeCordRef}
              x1="32"
              y1="0"
              x2="32"
              y2="220"
              stroke="url(#goldRopeGrad)"
              strokeWidth="8.5"
              strokeLinecap="round"
            />
            {/* Subtle diagonal braid overlay */}
            <line
              ref={ropeBraidRef}
              x1="32"
              y1="0"
              x2="32"
              y2="220"
              stroke="url(#braidPattern)"
              strokeWidth="8.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Draggable Decorative Golden Tassel Handle */}
          <div
            ref={tasselGroupRef}
            role="button"
            tabIndex={0}
            aria-label="Pull the golden rope down to open the velvet curtains"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            onKeyDown={handleRopeKeyDown}
            style={{ top: '208px' }}
            className={`group absolute left-1/2 -translate-x-1/2 touch-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF87] ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Expanding golden halo while pulling */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-full transition-opacity duration-200"
              style={{
                opacity: isDragging ? 0.55 + pullProgress * 0.45 : 0.25,
                background:
                  'radial-gradient(circle, rgba(212, 175, 135, 0.45) 0%, transparent 70%)',
                transform: `scale(${1 + pullProgress * 0.45})`,
              }}
            />

            {/* Generous touch target around ornate tassel */}
            <div className="relative flex flex-col items-center px-4 pb-5 pt-1">
              <svg
                width="54"
                height="136"
                viewBox="0 0 54 136"
                className="drop-shadow-[0_14px_22px_rgba(0,0,0,0.75)] transition-transform duration-200 group-hover:scale-105"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="tasselCrown" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7D5A30" />
                    <stop offset="38%" stopColor="#F5E1C3" />
                    <stop offset="70%" stopColor="#D4AF87" />
                    <stop offset="100%" stopColor="#6B4A23" />
                  </linearGradient>
                  <linearGradient id="tasselSilk" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#EBD2B4" />
                    <stop offset="45%" stopColor="#D4AF87" />
                    <stop offset="100%" stopColor="#8E6738" />
                  </linearGradient>
                </defs>

                {/* Upper decorative gold knot ring */}
                <ellipse cx="27" cy="14" rx="11" ry="8" fill="url(#tasselCrown)" />
                <rect x="19" y="21" width="16" height="6" rx="3" fill="#6D4B24" />
                {/* Ornate velvet-and-gold bulb */}
                <path
                  d="M 15 27 C 13 39, 13 48, 17 55 L 37 55 C 41 48, 41 39, 39 27 Z"
                  fill="url(#tasselCrown)"
                />
                <line
                  x1="15"
                  y1="38"
                  x2="39"
                  y2="38"
                  stroke="#641E2C"
                  strokeWidth="2.5"
                  strokeOpacity="0.7"
                />
                {/* Collar ring */}
                <rect x="16" y="54" width="22" height="7" rx="3.5" fill="#F2DBC0" />
                <rect x="17" y="57" width="20" height="2" fill="#8C6536" />

                {/* Flowing silk tassel strands */}
                <path
                  d="M 17 61 L 10 124 C 16 130, 38 130, 44 124 L 37 61 Z"
                  fill="url(#tasselSilk)"
                />
                {/* Individual strand shading lines */}
                {[18, 22, 27, 32, 36].map((xPos, i) => (
                  <line
                    key={xPos}
                    x1={xPos}
                    y1="62"
                    x2={14 + i * 6.5}
                    y2="126"
                    stroke="#6B4A23"
                    strokeWidth="1.2"
                    strokeOpacity="0.48"
                  />
                ))}
              </svg>

              {/* Subtle animated downward cue arrow + pull progress */}
              <div className="mt-1 flex flex-col items-center gap-1">
                <div
                  className={`flex flex-col items-center text-[#EBD2B4] transition-opacity duration-200 ${
                    isDragging ? 'opacity-100' : 'opacity-85'
                  }`}
                >
                  <ChevronDown className="h-5 w-5 animate-bounce" aria-hidden="true" />
                  <span className="font-body text-[11px] font-medium tracking-[0.14em] text-[#FFF4E6]/85 uppercase">
                    {isDragging ? `${Math.round(pullProgress * 100)}%` : 'Pull'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
