import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ec4899', '#a78bfa', '#22d3ee'];

export const ConfettiBurst = React.memo<{ show: boolean; onDone?: () => void }>(({ show, onDone }) => {
  const [visible, setVisible] = useState(false);

  const particles = useMemo(() => {
    return Array.from({ length: 26 }).map((_, i) => ({
      id: i,
      x: rand(-160, 160),
      y: rand(-220, -60),
      r: rand(0, 360),
      s: rand(0.8, 1.6),
      color: COLORS[i % COLORS.length],
      delay: rand(0, 0.08),
    }));
  }, [show]);

  useEffect(() => {
    if (!show) return;
    setVisible(true);
    const t = window.setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, 1200);
    return () => window.clearTimeout(t);
  }, [show, onDone]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[1200] pointer-events-none flex items-center justify-center">
      <div className="relative w-1 h-1">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
            animate={{ x: p.x, y: p.y, rotate: p.r, opacity: 0, scale: p.s }}
            transition={{ duration: 1.05, delay: p.delay, ease: 'easeOut' }}
            className="absolute w-2.5 h-2.5 rounded-sm"
            style={{ backgroundColor: p.color }}
          />
        ))}
      </div>
    </div>
  );
});

ConfettiBurst.displayName = 'ConfettiBurst';

