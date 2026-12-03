import { useEffect, useRef, useState } from 'react';

type Keys = Record<string, (() => void) | undefined>;

// Kdo chodí po tlačítkách tabulátorem, tomu Enter a mezerník musí aktivovat to zaostřené.
let tabbing = false;
window.addEventListener('keydown', (event) => event.key === 'Tab' && (tabbing = true), true);
window.addEventListener('pointerdown', () => (tabbing = false), true);

/** Klávesové zkratky: '1', 'Enter', 'Space', 'ArrowLeft', 'm'… V textových polích mlčí. */
export function useHotkeys(keys: Keys): void {
  const ref = useRef(keys);
  ref.current = keys;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const key = event.key === ' ' ? 'Space' : event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const handler = ref.current[key];
      if (!handler) return;
      if (tabbing && (key === 'Enter' || key === 'Space') && target?.closest?.('button, a, summary')) return;
      // Zabrání tomu, aby Enter/mezerník ještě „klikl“ na zaostřené tlačítko.
      event.preventDefault();
      if (!event.repeat) handler();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

/** Odpočet k pevnému času; volá onEnd jednou. */
export function useCountdown(endsAt: number | null, onEnd: () => void): number {
  const [, setTick] = useState(0);
  const ended = useRef(false);
  const callback = useRef(onEnd);
  callback.current = onEnd;
  useEffect(() => {
    if (endsAt === null) return;
    ended.current = false;
    const timer = setInterval(() => setTick((t) => t + 1), 200);
    return () => clearInterval(timer);
  }, [endsAt]);
  const left = endsAt === null ? 0 : Math.max(0, endsAt - Date.now()) / 1000;
  useEffect(() => {
    if (endsAt !== null && left <= 0 && !ended.current) {
      ended.current = true;
      callback.current();
    }
  }, [endsAt, left]);
  return left;
}

export const clock = (seconds: number) => {
  const total = Math.ceil(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};
