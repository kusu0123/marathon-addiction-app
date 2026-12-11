import React, { useEffect, useRef } from 'react';

interface ConfettiOverlayProps {
  burstKey: number;
  variant?: 'neon' | 'gold' | 'warning';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  alpha: number;
  shape: 'rect' | 'circle';
}

const PALETTES = {
  neon: ['#39ff14', '#00f5d4', '#ff6b00', '#facc15', '#ffffff'],
  gold: ['#facc15', '#ff6b00', '#39ff14', '#fb923c', '#ffffff'],
  warning: ['#ff3b30', '#ff6b00', '#facc15'],
};

export const ConfettiOverlay: React.FC<ConfettiOverlayProps> = ({
  burstKey,
  variant = 'neon',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (burstKey === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = PALETTES[variant];
    const count = variant === 'gold' ? 160 : 110;
    const particles: Particle[] = [];

    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 4 + Math.random() * 11;
      const originX =
        i % 3 === 0
          ? canvas.width * 0.25
          : i % 3 === 1
          ? canvas.width * 0.75
          : canvas.width * 0.5;
      const originY = canvas.height * 0.35;

      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 6,
        size: 5 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        alpha: 1,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
      });
    }

    let frameId = 0;
    let frames = 0;

    const animate = () => {
      frames += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.26; // gravity
        p.vx *= 0.99;
        p.rotation += p.vr;
        if (frames > 45) {
          p.alpha = Math.max(0, p.alpha - 0.018);
        }

        if (p.alpha > 0.02 && p.y < canvas.height + 40) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;

          if (p.shape === 'rect') {
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size / 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (alive && frames < 160) {
        frameId = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [burstKey, variant]);

  if (burstKey === 0) return null;

  return (
    <>
      <div
        key={`flash-${burstKey}`}
        className={`pointer-events-none fixed inset-0 z-50 animate-screen-flash ${
          variant === 'warning'
            ? 'bg-red-500/35'
            : variant === 'gold'
            ? 'bg-[#ff6b00]/25'
            : 'bg-[#39ff14]/20'
        }`}
      />
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      />
    </>
  );
};
