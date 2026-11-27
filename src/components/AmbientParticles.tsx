import { useEffect, useRef } from 'react';

export type ParticleMode = 'welcome' | 'curtain' | 'reveal' | 'celebration';

interface AmbientParticlesProps {
  mode: ParticleMode;
  className?: string;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  color: string;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  swayPhase: number;
  alpha: number;
  color: string;
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wingPhase: number;
  size: number;
  alpha: number;
  color: string;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export function AmbientParticles({ mode, className = '' }: AmbientParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animFrame = 0;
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

    const dustCount = mode === 'celebration' ? 58 : mode === 'reveal' ? 46 : 36;
    const petalCount = mode === 'reveal' ? 18 : mode === 'celebration' ? 24 : mode === 'welcome' ? 6 : 0;
    const butterflyCount = mode === 'celebration' ? 7 : 0;

    const goldPalette = ['#D4AF87', '#FFF4E6', '#EBD2B4', '#E8B4B8'];
    const petalPalette = ['#E8B4B8', '#F4D4D6', '#D4AF87', '#FFF4E6'];

    const dust: DustMote[] = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.12 - Math.random() * 0.28,
      radius: 0.9 + Math.random() * 2.1,
      alpha: 0.15 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      color: goldPalette[Math.floor(Math.random() * goldPalette.length)],
    }));

    const petals: Petal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: -0.25 + Math.random() * 0.5,
      vy: 0.35 + Math.random() * 0.6,
      size: 4.5 + Math.random() * 5.5,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.4,
      color: petalPalette[Math.floor(Math.random() * petalPalette.length)],
    }));

    const butterflies: Butterfly[] = Array.from({ length: butterflyCount }, () => ({
      x: Math.random() * width,
      y: height * (0.2 + Math.random() * 0.65),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.55),
      vy: (Math.random() - 0.5) * 0.35,
      wingPhase: Math.random() * Math.PI * 2,
      size: 7 + Math.random() * 5,
      alpha: 0.6 + Math.random() * 0.32,
      color: Math.random() > 0.45 ? '#EBD2B4' : '#E8B4B8',
    }));

    const sparks: FireworkSpark[] = [];
    let fireworkCooldown = 45;

    const spawnFirework = () => {
      const originX = width * (0.15 + Math.random() * 0.7);
      const originY = height * (0.12 + Math.random() * 0.38);
      const sparkCount = 26;
      const palette = ['#D4AF87', '#FFF4E6', '#E8B4B8', '#F2D6B3'];
      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.2;
        const speed = 1.1 + Math.random() * 2.4;
        sparks.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 58 + Math.random() * 32,
          color: palette[Math.floor(Math.random() * palette.length)],
          size: 1.3 + Math.random() * 1.4,
        });
      }
    };

    if (mode === 'celebration') {
      spawnFirework();
    }

    let t = 0;
    const render = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      // 1. Golden Dust Motes
      for (const d of dust) {
        d.x += d.vx + Math.sin(t + d.phase) * 0.14;
        d.y += d.vy;
        if (d.y < -12) {
          d.y = height + 12;
          d.x = Math.random() * width;
        }
        if (d.x < -12) d.x = width + 12;
        if (d.x > width + 12) d.x = -12;

        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.8 + d.phase);
        ctx.save();
        ctx.globalAlpha = d.alpha * twinkle;
        ctx.fillStyle = d.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#D4AF87';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Drifting Flower Petals
      for (const p of petals) {
        p.swayPhase += 0.018;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.48;
        p.y += p.vy;
        p.rotation += p.vRot;

        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(
          p.size * 0.85,
          -p.size * 0.55,
          p.size * 0.7,
          p.size * 0.65,
          0,
          p.size
        );
        ctx.bezierCurveTo(
          -p.size * 0.7,
          p.size * 0.65,
          -p.size * 0.85,
          -p.size * 0.55,
          0,
          -p.size
        );
        ctx.fill();
        ctx.restore();
      }

      // 3. Fluttering Golden Butterflies (Celebration Scene)
      for (const b of butterflies) {
        b.wingPhase += 0.17;
        b.x += b.vx;
        b.y += b.vy + Math.sin(t * 2.2 + b.wingPhase * 0.15) * 0.45;

        if (b.x > width + 30) b.x = -30;
        if (b.x < -30) b.x = width + 30;
        if (b.y < 40) b.vy = Math.abs(b.vy);
        if (b.y > height - 60) b.vy = -Math.abs(b.vy);

        const wingScale = 0.25 + 0.75 * Math.abs(Math.sin(b.wingPhase));
        const angle = Math.atan2(b.vy, b.vx) * 0.25;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(angle);
        ctx.globalAlpha = b.alpha;
        ctx.fillStyle = b.color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#D4AF87';

        // Left & right stylized delicate wings
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(side * wingScale, 1);
          // Upper wing
          ctx.beginPath();
          ctx.ellipse(b.size * 0.55, -b.size * 0.35, b.size * 0.65, b.size * 0.42, -0.35, 0, Math.PI * 2);
          ctx.fill();
          // Lower wing
          ctx.beginPath();
          ctx.ellipse(b.size * 0.4, b.size * 0.35, b.size * 0.42, b.size * 0.32, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // 4. Subtle Champagne Fireworks (Celebration Scene)
      if (mode === 'celebration') {
        fireworkCooldown -= 1;
        if (fireworkCooldown <= 0) {
          spawnFirework();
          fireworkCooldown = 115 + Math.floor(Math.random() * 90);
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += 1;
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.982;
          s.vy = s.vy * 0.982 + 0.018;

          const progress = s.life / s.maxLife;
          if (progress >= 1) {
            sparks.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = (1 - progress) * 0.72;
          ctx.fillStyle = s.color;
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#D4AF87';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * (1 - progress * 0.4), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      animFrame = window.requestAnimationFrame(render);
    };

    animFrame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animFrame);
      window.removeEventListener('resize', resize);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-20 ${className}`}
    />
  );
}
