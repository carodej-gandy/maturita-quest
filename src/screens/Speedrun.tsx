// 60s aréna jen z naučených témat: za každé tři správné v řadě +3 sekundy. „Nevím“ zastaví čas.
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Explanation } from '../components/Explanation';
import { Confetti } from '../components/Fx';
import { optionClass, optionOrder } from '../components/Quiz';
import { ScopePicker, topicsIn, type Scope } from '../components/ScopePicker';
import { Button, Kbd, Rich, Screen } from '../components/ui';
import { useCountdown, useHotkeys } from '../lib/hooks';
import { shuffle } from '../lib/random';
import { sound } from '../lib/sound';
import { learnedTopics, quizItems, type QuizItem } from '../lib/srs';
import { useNav } from '../nav';
import { useContent } from '../store/content';
import { useGame, useHoldCelebration } from '../store/game';

export function Speedrun({ topicId }: { topicId?: string }) {
  const go = useNav();
  const { topics } = useContent();
  const { progress, answer, dontKnow, update, popup, snapshot } = useGame();
  const learned = learnedTopics(topics, progress);
  const [scope, setScope] = useState<Scope>(topicId ? `topic:${topicId}` : 'all');
  const [phase, setPhase] = useState<'ready' | 'run' | 'over'>('ready');
  const [endsAt, setEndsAt] = useState<number | null>(null);
  /** Zbývající sekundy, dokud se čte vysvětlení. */
  const [paused, setPaused] = useState<number | null>(null);
  const [current, setCurrent] = useState<{ item: QuizItem; order: number[]; n: number } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<QuizItem[]>([]);
  const [record, setRecord] = useState(false);
  const queue = useRef<QuizItem[]>([]);
  const row = useRef(0);
  const scoreRef = useRef(0);
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(pending.current), []);

  const pool = () => quizItems(topicsIn(scope, learned));

  const draw = () => {
    if (!queue.current.length) queue.current = shuffle(pool());
    const item = queue.current.pop();
    if (!item) return;
    setCurrent((c) => ({ item, order: optionOrder(item.question), n: (c?.n ?? 0) + 1 }));
    setPicked(null);
    setPaused(null);
  };

  const start = () => {
    queue.current = [];
    if (!pool().length) return;
    clearTimeout(pending.current);
    row.current = 0;
    scoreRef.current = 0;
    setScore(0);
    setMissed([]);
    setRecord(false);
    setPhase('run');
    setEndsAt(Date.now() + 60_000);
    draw();
  };

  const finish = () => {
    clearTimeout(pending.current);
    setPhase('over');
    setEndsAt(null);
    const final = scoreRef.current;
    if (final > snapshot().stats.speedBest) {
      setRecord(true);
      update((p) => ({ ...p, stats: { ...p.stats, speedBest: final } }));
      sound.victory();
    }
  };

  const left = useCountdown(endsAt, finish);
  const seconds = Math.ceil(paused ?? left);
  useHoldCelebration(phase === 'run');

  useEffect(() => {
    if (phase === 'run' && paused === null && seconds <= 10 && seconds > 0) sound.tick();
  }, [phase, paused, seconds]);

  const choose = (slot: number) => {
    if (phase !== 'run' || picked !== null || paused !== null || !current) return;
    const { question } = current.item;
    const value = current.order[slot];
    if (value === undefined) return;
    const ok = value === question.correct;
    setPicked(value);
    answer(question.id, ok, 8);
    if (ok) {
      scoreRef.current++;
      setScore(scoreRef.current);
      row.current++;
      if (row.current % 3 === 0) {
        setEndsAt((end) => (end ?? Date.now()) + 3000);
        popup('⏱️ +3 s');
      }
    } else {
      row.current = 0;
      setMissed((list) => [...list, current.item]);
    }
    pending.current = setTimeout(draw, ok ? 350 : 1400);
  };

  const giveUp = () => {
    if (phase !== 'run' || picked !== null || paused !== null || !current) return;
    dontKnow(current.item.question.id);
    row.current = 0;
    setMissed((list) => [...list, current.item]);
    setPicked(-1);
    setPaused(left);
    setEndsAt(null);
  };

  const resume = () => {
    if (paused === null) return;
    setEndsAt(Date.now() + paused * 1000);
    draw();
  };

  useHotkeys({
    '1': () => choose(0),
    '2': () => choose(1),
    '3': () => choose(2),
    '4': () => choose(3),
    n: giveUp,
    Enter: phase !== 'run' ? start : paused !== null ? resume : undefined,
  });

  if (phase === 'ready') {
    return (
      <Screen title="60s speedrun aréna" hint="Jen z toho, co už máš naučené. Klávesy 1–4, tři správně v řadě = +3 sekundy.">
        <div className="card mx-auto max-w-md space-y-4 p-6 text-center">
          <p className="text-muted">
            Tvůj rekord: <strong className="text-ink">{progress.stats.speedBest}</strong> · naučených témat: {learned.length}
          </p>
          <ScopePicker value={scope} onChange={setScope} topics={learned} />
          <Button variant="fire" className="w-full text-lg" onClick={start}>
            START <Kbd>Enter</Kbd>
          </Button>
        </div>
      </Screen>
    );
  }

  if (phase === 'over') {
    return (
      <Screen title={record ? 'Nový rekord! 🚀' : 'Čas vypršel ⏱️'}>
        {record && <Confetti />}
        <div className="card mx-auto max-w-2xl p-6 text-center">
          <p className="text-6xl font-black text-accent tabular-nums">{score}</p>
          <p className="text-muted">správných odpovědí · rekord {progress.stats.speedBest}</p>
          {missed.length > 0 && (
            <ul className="mt-5 space-y-2 text-left text-sm">
              {missed.slice(-5).map(({ question }, i) => (
                <li key={i} className="rounded-lg bg-surface-2 p-3">
                  <Rich text={question.q} /> <strong className="text-good">→ {question.options[question.correct]}</strong>
                  <p className="text-muted">
                    <Rich text={question.explain} />
                  </p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="primary" onClick={start}>
              Znovu <Kbd>Enter</Kbd>
            </Button>
            <Button onClick={() => go({ name: 'games' })}>Jiná hra</Button>
          </div>
        </div>
      </Screen>
    );
  }

  const question = current!.item.question;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center justify-between">
        <span className={`text-4xl font-black tabular-nums ${seconds <= 10 ? 'text-bad' : 'text-accent'}`}>
          {seconds} s {paused !== null && <span className="text-base text-muted">⏸ čas stojí</span>}
        </span>
        <span className="text-2xl font-black text-good tabular-nums">✓ {score}</span>
      </div>
      <motion.div key={current!.n} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.12 }}>
        <p className="mb-1 text-sm text-muted">
          {current!.item.topic.title}
          {question.type === 'tf' && ' · Pravda, nebo lež?'}
        </p>
        <h2 className="mb-5 text-xl font-bold">
          <Rich text={question.q} />
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {current!.order.map((value, slot) => (
            <button key={value} type="button" className={optionClass(value, picked, question.correct)} onClick={() => choose(slot)} disabled={picked !== null}>
              <span className="kbd">{slot + 1}</span>
              <span className="text-left">
                <Rich text={question.options[value]} />
              </span>
            </button>
          ))}
        </div>
      </motion.div>
      {picked === null && (
        <div className="mt-4 flex justify-center">
          <Button variant="ghost" onClick={giveUp}>
            🤷 Nevím – ukaž vysvětlení <Kbd>N</Kbd>
          </Button>
        </div>
      )}
      {paused !== null && (
        <Explanation key={current!.n} item={current!.item} verdict="idk">
          <Button variant="primary" onClick={resume}>
            Pokračovat v závodě <Kbd>Enter</Kbd>
          </Button>
        </Explanation>
      )}
    </div>
  );
}
