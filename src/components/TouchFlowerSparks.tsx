import { useEffect, useRef } from 'react';

interface FlowerSpark {
  kind: 'flower' | 'petal' | 'spark';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
  centerColor: string;
  petals: number;
}

const FLOWER_COLORS = ['#E8B4B8', '#F6D8DA', '#FFF4E6', '#EBD2B4', '#D4AF87'];
const SPARK_COLORS = ['#FFF4E6', '#EBD2B4', '#D4AF87', '#E8B4B8'];
const MAX_PARTICLES = 140;

export function TouchFlowerSparks() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles: FlowerSpark[] = [];
    let animFrame: number | null = null;
    let isPointerActive = false;
    let lastTrailTime = 0;
    let lastTrailX = 0;
    let lastTrailY = 0;

    const drawBlossom = (
      x: number,
      y: number,
      size: number,
      rotation: number,
      petalCount: number,
      color: string,
      centerColor: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = 'rgba(212, 175, 135, 0.45)';

      for (let i = 0; i < petalCount; i++) {
        const angle = (Math.PI * 2 * i) / petalCount;
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(0, -size * 0.58, size * 0.34, size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Warm golden blossom center
      ctx.shadowBlur = 4;
      ctx.fillStyle = centerColor;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawPetal = (
      x: number,
      y: number,
      size: number,
      rotation: number,
      color: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.bezierCurveTo(size * 0.85, -size * 0.45, size * 0.65, size * 0.65, 0, size);
      ctx.bezierCurveTo(-size * 0.65, size * 0.65, -size * 0.85, -size * 0.45, 0, -size);
      ctx.fill();
      ctx.restore();
    };

    const drawStarSpark = (
      x: number,
      y: number,
      size: number,
      rotation: number,
      color: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#D4AF87';

      // Delicate 4-point champagne sparkle
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(0, 0, size, 0);
      ctx.quadraticCurveTo(0, 0, 0, size);
      ctx.quadraticCurveTo(0, 0, -size, 0);
      ctx.quadraticCurveTo(0, 0, 0, -size);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const ensureLoopRunning = () => {
      if (animFrame !== null) return;

      const step = () => {
        ctx.clearRect(0, 0, width, height);

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += 1;
          const progress = p.life / p.maxLife;
          if (progress >= 1) {
            particles.splice(i, 1);
            continue;
          }

          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.965;
          p.vy = p.vy * 0.965 + (p.kind === 'spark' ? 0.012 : 0.026);
          p.rotation += p.vRot;

          // Smooth bloom-in then silk fade-out curve
          const easeIn = Math.min(1, progress * 5);
          const fadeOut = 1 - Math.pow(progress, 1.7);
          const alpha = easeIn * fadeOut * (p.kind === 'spark' ? 0.9 : 0.86);
          const scale = 0.55 + 0.55 * easeIn * (1 - progress * 0.25);

          if (p.kind === 'flower') {
            drawBlossom(
              p.x,
              p.y,
              p.size * scale,
              p.rotation,
              p.petals,
              p.color,
              p.centerColor,
              alpha
            );
          } else if (p.kind === 'petal') {
            drawPetal(p.x, p.y, p.size * scale, p.rotation, p.color, alpha);
          } else {
            drawStarSpark(p.x, p.y, p.size * scale, p.rotation, p.color, alpha);
          }
        }

        if (particles.length > 0) {
          animFrame = window.requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, width, height);
          animFrame = null;
        }
      };

      animFrame = window.requestAnimationFrame(step);
    };

    const pushParticle = (particle: FlowerSpark) => {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      particles.push(particle);
    };

    const spawnBurst = (x: number, y: number, compact = false) => {
      const flowerCount = compact ? 1 : 5;
      const petalCount = compact ? 1 : 4;
      const sparkCount = compact ? 2 : 7;

      for (let i = 0; i < flowerCount; i++) {
        const angle = (Math.PI * 2 * i) / flowerCount + (Math.random() - 0.5) * 0.7;
        const speed = (compact ? 0.7 : 1.1) + Math.random() * (compact ? 1.1 : 2.1);
        pushParticle({
          kind: 'flower',
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (compact ? 0.35 : 0.75),
          size: (compact ? 4.5 : 5.5) + Math.random() * 4.5,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.08,
          life: 0,
          maxLife: (compact ? 38 : 54) + Math.random() * 24,
          color: FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)],
          centerColor: '#D4AF87',
          petals: Math.random() > 0.35 ? 5 : 6,
        });
      }

      for (let i = 0; i < petalCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.8 + Math.random() * 1.9;
        pushParticle({
          kind: 'petal',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          size: 3.5 + Math.random() * 3.5,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.11,
          life: 0,
          maxLife: 46 + Math.random() * 24,
          color: FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)],
          centerColor: '#D4AF87',
          petals: 1,
        });
      }

      for (let i = 0; i < sparkCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (compact ? 0.9 : 1.4) + Math.random() * (compact ? 1.4 : 2.8);
        pushParticle({
          kind: 'spark',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          size: 2.5 + Math.random() * 3.8,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.06,
          life: 0,
          maxLife: 32 + Math.random() * 22,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          centerColor: '#FFF4E6',
          petals: 4,
        });
      }

      ensureLoopRunning();
    };

    const handlePointerDown = (e: PointerEvent) => {
      isPointerActive = true;
      lastTrailX = e.clientX;
      lastTrailY = e.clientY;
      lastTrailTime = performance.now();
      spawnBurst(e.clientX, e.clientY, false);
    };

    const handlePointerMove = (e: PointerEvent) => {
      // Trail blossoms when touching/dragging on mobile or dragging with mouse button pressed
      if (!isPointerActive && e.pointerType !== 'touch') return;
      const now = performance.now();
      if (now - lastTrailTime < 55) return;
      const dx = e.clientX - lastTrailX;
      const dy = e.clientY - lastTrailY;
      if (dx * dx + dy * dy < 324) return; // >= 18px movement

      lastTrailTime = now;
      lastTrailX = e.clientX;
      lastTrailY = e.clientY;
      spawnBurst(e.clientX, e.clientY, true);
    };

    const handlePointerUp = () => {
      isPointerActive = false;
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });

    return () => {
      if (animFrame !== null) {
        window.cancelAnimationFrame(animFrame);
      }
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  );
}
