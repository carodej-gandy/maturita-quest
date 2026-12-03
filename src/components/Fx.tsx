// Odměňovací efekty: vyskakující XP, achievementy, level-up a konfety.
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { titleFor } from '../lib/xp';
import { useGame } from '../store/game';
import { Button, Kbd } from './ui';

export function Confetti({ pieces = 170 }: { pieces?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#7c5cff', '#22d3ee', '#34d399', '#fbbf24', '#fb7185', '#f472b6'];
    const parts = Array.from({ length: pieces }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 240,
      y: canvas.height * 0.42,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 15 - 3,
      size: 6 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
    }));
    let frame = 0;
    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (++frame > 170) return;
      for (const p of parts) {
        p.vy += 0.34;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [pieces]);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-40" aria-hidden />;
}

function LevelUp({ level, onClose }: { level: number; onClose: () => void }) {
  // Dokud je okno otevřené, klávesy nesmí propadnout do hry pod ním.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.key === 'Enter' || event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-label="Level up"
    >
      <Confetti pieces={220} />
      <motion.div className="card glow relative z-50 max-w-md p-10 text-center" initial={{ scale: 0.5, rotate: -4 }} animate={{ scale: 1, rotate: 0 }}>
        <p className="text-sm font-bold tracking-[0.35em] text-accent">LEVEL UP</p>
        <p className="my-2 text-7xl font-black text-primary">{level}</p>
        <p className="text-xl font-bold">{titleFor(level)}</p>
        <p className="mt-2 text-muted">+25 Brain Coinů za nový level</p>
        <Button variant="primary" className="mt-6" onClick={onClose}>
          Jedu dál <Kbd>Enter</Kbd>
        </Button>
      </motion.div>
    </motion.div>
  );
}

export function FxLayer() {
  const { popups, toasts, levelUp, closeLevelUp } = useGame();
  return (
    <>
      <div className="pointer-events-none fixed top-5 left-[42%] z-30 -translate-x-1/2" aria-live="polite">
        <AnimatePresence>
          {popups.map((p) => (
            <motion.p
              key={p.id}
              className="text-center text-2xl font-black whitespace-pre text-good drop-shadow-lg"
              initial={{ opacity: 0, y: 18, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24 }}
            >
              {p.text}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>
      <div className="pointer-events-none fixed right-4 bottom-4 z-30 flex w-80 flex-col gap-2" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              className="card glow flex items-center gap-3 p-3"
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
            >
              <span className="text-3xl">{t.icon}</span>
              <span>
                <strong className="block">{t.title}</strong>
                <span className="text-sm text-muted">{t.text}</span>
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>{levelUp !== null && <LevelUp level={levelUp} onClose={closeLevelUp} />}</AnimatePresence>
    </>
  );
}
