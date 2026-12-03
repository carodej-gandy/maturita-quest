// Spojovačka: dva sloupce, páruje se klikáním (nebo 1–5 vlevo a 6–0 vpravo).
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useHotkeys } from '../lib/hooks';
import { shuffle } from '../lib/random';
import { sound } from '../lib/sound';
import { useGame, useHoldCelebration } from '../store/game';
import { Button, Kbd } from './ui';

/** Vybere náhodné dvojice tak, aby se neopakovala žádná levá ani pravá strana. */
export function pickPairs(pairs: [string, string][], count = 5): [string, string][] {
  const left = new Set<string>();
  const right = new Set<string>();
  const out: [string, string][] = [];
  for (const [a, b] of shuffle(pairs)) {
    if (out.length === count) break;
    if (left.has(a) || right.has(b)) continue;
    left.add(a);
    right.add(b);
    out.push([a, b]);
  }
  return out;
}

type Side = 'left' | 'right';

export function MatchRound({ pairs, onDone }: { pairs: [string, string][]; onDone: (result: { seconds: number; mistakes: number }) => void }) {
  const { answer, dontKnow } = useGame();
  const [orders] = useState(() => ({ left: shuffle(pairs.map((_, i) => i)), right: shuffle(pairs.map((_, i) => i)) }));
  const [selected, setSelected] = useState<{ side: Side; pair: number } | null>(null);
  const [solved, setSolved] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ left: number; right: number; key: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  /** Poslední napovězená dvojice – zůstane vidět, ať se ji naučíš. */
  const [hint, setHint] = useState<number | null>(null);
  const started = useRef(Date.now());
  const finished = useRef(false);
  useHoldCelebration(solved.length < pairs.length);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!finished.current) setSeconds((Date.now() - started.current) / 1000);
    }, 100);
    return () => clearInterval(timer);
  }, []);

  const solve = (pair: number, totalMistakes: number) => {
    const next = [...solved, pair];
    setSolved(next);
    if (next.length === pairs.length) {
      finished.current = true;
      const total = (Date.now() - started.current) / 1000;
      setSeconds(total);
      setTimeout(() => onDone({ seconds: total, mistakes: totalMistakes }), 900);
    }
  };

  const pick = (side: Side, pair: number | undefined) => {
    if (pair === undefined || solved.includes(pair) || finished.current) return;
    setWrong(null);
    if (!selected || selected.side === side) {
      sound.click();
      setSelected({ side, pair });
      return;
    }
    setSelected(null);
    if (selected.pair === pair) {
      answer(null, true, 5);
      solve(pair, mistakes);
    } else {
      answer(null, false);
      setMistakes(mistakes + 1);
      const [left, right] = side === 'left' ? [pair, selected.pair] : [selected.pair, pair];
      setWrong({ left, right, key: Date.now() });
    }
  };

  const giveUp = () => {
    if (finished.current) return;
    const pair = selected?.side === 'left' ? selected.pair : orders.left.find((p) => !solved.includes(p));
    if (pair === undefined) return;
    dontKnow(null);
    setSelected(null);
    setWrong(null);
    setHint(pair);
    setMistakes(mistakes + 1);
    solve(pair, mistakes + 1);
  };

  useHotkeys({
    ...Object.fromEntries(
      ['1', '2', '3', '4', '5'].map((key, i) => [key, () => pick('left', orders.left[i])]).concat(['6', '7', '8', '9', '0'].map((key, i) => [key, () => pick('right', orders.right[i])])),
    ),
    n: giveUp,
  });

  const column = (side: Side) => (
    <div className="grid content-start gap-3">
      {orders[side].map((pair, slot) => {
        const done = solved.includes(pair);
        const active = selected?.side === side && selected.pair === pair;
        const shake = wrong?.[side] === pair;
        const hinted = hint === pair;
        return (
          <motion.button
            key={pair}
            type="button"
            className={`option min-h-16 ${done ? 'option-good pointer-events-none' : ''} ${hinted ? 'option-active' : ''} ${active ? 'option-active' : ''} ${shake ? 'option-bad' : ''}`}
            animate={done ? { opacity: hinted ? 0.85 : 0.25, scale: 0.97 } : shake ? { x: [0, -9, 9, -5, 5, 0] } : { opacity: 1, scale: 1, x: 0 }}
            onClick={() => pick(side, pair)}
            disabled={done}
          >
            <span className="kbd">{side === 'left' ? slot + 1 : (slot + 6) % 10}</span>
            <span className="text-left">{pairs[pair][side === 'left' ? 0 : 1]}</span>
          </motion.button>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-3xl">
      <p className="mb-3 text-center text-3xl font-black tabular-nums">
        {seconds.toFixed(1)} s {mistakes > 0 && <span className="text-base text-bad">· chyby: {mistakes}</span>}
      </p>
      <div className="grid grid-cols-2 gap-4">
        {column('left')}
        {column('right')}
      </div>
      {hint !== null && (
        <p className="mt-4 rounded-xl border border-accent bg-accent/10 p-3 text-center">
          💡 <strong>{pairs[hint][0]}</strong> patří k <strong>{pairs[hint][1]}</strong>
        </p>
      )}
      <div className="mt-4 flex justify-center">
        <Button variant="ghost" onClick={giveUp}>
          🤷 Nevím – spoj jednu za mě <Kbd>N</Kbd>
        </Button>
      </div>
    </div>
  );
}
