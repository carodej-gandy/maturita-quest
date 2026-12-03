// Otázky k právě přečtenému tématu. Co nevyjde (nebo „Nevím“), vrátí se, dokud to nesedne.
import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import { useHotkeys } from '../lib/hooks';
import { shuffle } from '../lib/random';
import type { QuizItem } from '../lib/srs';
import type { Question } from '../types';
import { useGame } from '../store/game';
import { Explanation, type Verdict } from './Explanation';
import { Bar, Button, Kbd, Rich } from './ui';

export interface QuizSummary {
  total: number;
  /** Kolik otázek vyšlo napoprvé. */
  firstTry: number;
}

/** Pořadí možností: u Pravda/Lež pevné, jinak zamíchané. */
export function optionOrder(question: Question): number[] {
  const indexes = question.options.map((_, i) => i);
  return question.type === 'tf' ? indexes : shuffle(indexes);
}

export function optionClass(slotValue: number, picked: number | null, correct: number): string {
  if (picked === null) return 'option';
  if (slotValue === correct) return 'option option-good';
  if (slotValue === picked) return 'option option-bad';
  return 'option opacity-45';
}

export function Quiz({ items, onDone, xpBase = 10 }: { items: QuizItem[]; onDone: (summary: QuizSummary) => void; xpBase?: number }) {
  const { answer, dontKnow } = useGame();
  const [queue, setQueue] = useState(() => items.map((item) => ({ item, again: false })));
  const [turn, setTurn] = useState(0);
  /** null = ještě neodpovězeno, -1 = „Nevím“. */
  const [picked, setPicked] = useState<number | null>(null);
  const firstTry = useRef(0);
  const { item, again } = queue[0];
  const { question } = item;
  // Každé nové kolo míchá možnosti znovu.
  const order = useMemo(() => optionOrder(question), [question, turn]);

  const answered = picked !== null;
  const verdict: Verdict = picked === -1 ? 'idk' : picked === question.correct ? 'good' : 'bad';
  const finishing = answered && verdict === 'good' && queue.length === 1;
  const mastered = items.length - queue.length + (answered && verdict === 'good' ? 1 : 0);

  const choose = (slot: number) => {
    const value = order[slot];
    if (answered || value === undefined) return;
    const ok = value === question.correct;
    if (ok && !again) firstTry.current++;
    setPicked(value);
    answer(question.id, ok, again ? Math.round(xpBase / 2) : xpBase);
  };

  const giveUp = () => {
    if (answered) return;
    setPicked(-1);
    dontKnow(question.id);
  };

  const next = () => {
    if (!answered) return;
    const rest = queue.slice(1);
    if (verdict !== 'good') rest.push({ item, again: true });
    if (!rest.length) return onDone({ total: items.length, firstTry: firstTry.current });
    setQueue(rest);
    setPicked(null);
    setTurn(turn + 1);
    document.querySelector('main')?.scrollTo(0, 0);
  };

  useHotkeys({
    '1': () => choose(0),
    '2': () => choose(1),
    '3': () => choose(2),
    '4': () => choose(3),
    n: giveUp,
    Enter: answered ? next : undefined,
  });

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-4 flex items-center gap-3">
        <Bar value={mastered / items.length} color="var(--good)" className="flex-1" />
        <span className="text-sm text-muted tabular-nums">
          ✓ {mastered}/{items.length}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={turn} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.18 }}>
          {again && <p className="mb-1 text-sm font-bold text-fire">🔁 Ještě jednou – teď už to víš</p>}
          {question.type === 'tf' && <p className="mb-1 text-sm font-semibold text-muted">Pravda, nebo lež?</p>}
          <h2 className="mb-5 text-xl leading-snug font-bold">
            <Rich text={question.q} />
          </h2>
          <motion.div className="grid gap-3 sm:grid-cols-2" animate={verdict === 'bad' && answered ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}>
            {order.map((value, slot) => (
              <button key={value} type="button" className={optionClass(value, picked, question.correct)} onClick={() => choose(slot)} disabled={answered}>
                <span className="kbd">{slot + 1}</span>
                <span className="text-left">
                  <Rich text={question.options[value]} />
                </span>
              </button>
            ))}
          </motion.div>
        </motion.div>
      </AnimatePresence>
      {!answered && (
        <div className="mt-4 flex justify-center">
          <Button variant="ghost" onClick={giveUp}>
            🤷 Nevím – ukaž vysvětlení <Kbd>N</Kbd>
          </Button>
        </div>
      )}
      {answered && (
        <Explanation key={turn} item={item} verdict={verdict}>
          <Button variant="primary" onClick={next}>
            {finishing ? 'Hotovo, pro odměnu' : 'Pokračovat'} <Kbd>Enter</Kbd>
          </Button>
        </Explanation>
      )}
    </div>
  );
}
