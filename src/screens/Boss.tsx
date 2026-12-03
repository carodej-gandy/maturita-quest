// Simulátor potítka: vylosuj otázku → 15 minut příprava → odškrtej osnovu a poraž bosse.
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Confetti } from '../components/Fx';
import { ScopePicker, topicsIn, type Scope } from '../components/ScopePicker';
import { Button, Kbd, Rich, Screen } from '../components/ui';
import { clock, useCountdown, useHotkeys } from '../lib/hooks';
import { outlineFor } from '../lib/content';
import { pickOne } from '../lib/random';
import { sound } from '../lib/sound';
import { learnedTopics } from '../lib/srs';
import { useNav } from '../nav';
import { useContent } from '../store/content';
import { useGame } from '../store/game';
import type { SubjectId, Topic } from '../types';

const PREP_MINUTES = 15;
const WIN_RATIO = 0.7;

const BOSSES: Record<SubjectId, { icon: string; name: string }> = {
  cjl: { icon: '🧛', name: 'Komisař literatury' },
  pov: { icon: '🤖', name: 'Přehřátý server' },
  das: { icon: '🐙', name: 'Broadcastová chobotnice' },
  en: { icon: '🦁', name: 'The Strict Examiner' },
};

function question(topic: Topic): string {
  if (topic.book) return `Rozbor díla: ${topic.title}`;
  if (topic.subject === 'en') return `Talk about: ${topic.title}`;
  return topic.title;
}

export function Boss({ topicId }: { topicId?: string }) {
  const go = useNav();
  const { topics, byId } = useContent();
  const { progress, finishActivity } = useGame();
  // Losuje se jen z naučeného; téma otevřené z Učiva jde vždycky.
  const learned = learnedTopics(topics, progress);
  const chosen = topicId ? byId[topicId] : undefined;
  const allowed = chosen && !learned.includes(chosen) ? [chosen, ...learned] : learned;
  const [scope, setScope] = useState<Scope>(topicId ? `topic:${topicId}` : 'all');
  const [phase, setPhase] = useState<'pick' | 'draw' | 'prep' | 'fight' | 'result'>('pick');
  const [topic, setTopic] = useState<Topic | null>(null);
  const [rolling, setRolling] = useState('');
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [checked, setChecked] = useState<number[]>([]);
  const [reward, setReward] = useState({ xp: 0, coins: 0, win: false });

  const outline = topic ? outlineFor(topic) : [];
  const hp = outline.length ? 1 - checked.length / outline.length : 1;
  const boss = topic ? BOSSES[topic.subject] : null;

  const draw = () => {
    const pool = topicsIn(scope, allowed);
    if (!pool.length) return;
    setTopic(pickOne(pool));
    setNotes('');
    setChecked([]);
    setPhase('draw');
  };

  // Krátké „losování“, než se ukáže otázka.
  const rollPool = useRef<Topic[]>([]);
  rollPool.current = topicsIn(scope, allowed);
  useEffect(() => {
    if (phase !== 'draw') return;
    const pool = rollPool.current;
    const spin = setInterval(() => {
      setRolling(question(pickOne(pool)));
      sound.tick();
    }, 90);
    const stop = setTimeout(() => {
      clearInterval(spin);
      setPhase('prep');
      setEndsAt(Date.now() + PREP_MINUTES * 60_000);
      sound.coin();
    }, 1300);
    return () => {
      clearInterval(spin);
      clearTimeout(stop);
    };
  }, [phase]);

  const ready = () => {
    setEndsAt(null);
    setPhase('fight');
  };

  const left = useCountdown(phase === 'prep' ? endsAt : null, ready);

  const toggle = (i: number) => {
    if (i >= outline.length) return;
    if (checked.includes(i)) return setChecked(checked.filter((x) => x !== i));
    sound.hit();
    setChecked([...checked, i]);
  };

  const evaluate = () => {
    const ratio = outline.length ? checked.length / outline.length : 0;
    const win = ratio >= WIN_RATIO;
    const xp = checked.length * 15 + (win ? 100 : 0);
    const coins = win ? 30 : checked.length ? 5 : 0;
    setReward({ xp, coins, win });
    setPhase('result');
    if (win) sound.victory();
    if (checked.length) finishActivity(xp, coins, (p) => (win ? { ...p, stats: { ...p.stats, bossWins: p.stats.bossWins + 1 } } : p));
  };

  useHotkeys({
    Enter: phase === 'pick' ? draw : phase === 'fight' ? evaluate : phase === 'result' ? draw : undefined,
    ...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [String(i + 1), phase === 'fight' ? () => toggle(i) : undefined])),
  });

  if (phase === 'pick') {
    return (
      <Screen title="Potítko – boss fight" hint={`Vylosuj otázku, ${PREP_MINUTES} minut si dělej osnovu a pak ji porovnej se vzorem.`}>
        <div className="card mx-auto max-w-md space-y-4 p-6 text-center">
          <p className="text-6xl">🐲</p>
          <p className="text-muted">
            Poražených bossů: <strong className="text-ink">{progress.stats.bossWins}</strong>
          </p>
          <ScopePicker value={scope} onChange={setScope} topics={allowed} />
          <Button variant="fire" className="w-full text-lg" onClick={draw}>
            Vylosovat otázku <Kbd>Enter</Kbd>
          </Button>
        </div>
      </Screen>
    );
  }

  if (phase === 'draw' || !topic || !boss) {
    return (
      <div className="grid h-full place-items-center text-center">
        <div>
          <p className="animate-bounce text-6xl">🎲</p>
          <p className="mt-4 text-2xl font-black">{rolling}</p>
        </div>
      </div>
    );
  }

  const header = (
    <div className="card glow mb-4 flex items-center gap-4 p-4">
      <motion.span key={checked.length} className="text-5xl" animate={{ x: checked.length ? [0, -8, 8, -4, 0] : 0, opacity: hp <= 1 - WIN_RATIO ? 0.45 : 1 }}>
        {boss.icon}
      </motion.span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">{boss.name}</p>
        <p className="text-lg leading-snug font-black">{question(topic)}</p>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2">
          <motion.div className="h-full bg-bad" animate={{ width: `${hp * 100}%` }} />
        </div>
      </div>
    </div>
  );

  if (phase === 'prep') {
    return (
      <div className="mx-auto max-w-3xl">
        {header}
        <p className={`mb-3 text-center text-5xl font-black tabular-nums ${left < 60 ? 'text-bad' : 'text-accent'}`}>{clock(left)}</p>
        <textarea
          className="input min-h-72 font-mono text-sm"
          placeholder={'Osnova (nikdo ji nehodnotí, slouží jen tobě):\n1.\n2.\n3.'}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) ready();
          }}
          autoFocus
          aria-label="Poznámky k osnově"
        />
        <div className="mt-3 flex justify-center">
          <Button variant="primary" onClick={ready}>
            Mám to, ukaž osnovu <Kbd>Ctrl</Kbd>+<Kbd>Enter</Kbd>
          </Button>
        </div>
      </div>
    );
  }

  if (phase === 'fight') {
    return (
      <div className="mx-auto max-w-5xl">
        {header}
        <p className="mb-3 text-sm text-muted">
          Řekni odpověď nahlas a odškrtni, co zaznělo. Každý bod je zásah. Na porážku potřebuješ {Math.ceil(outline.length * WIN_RATIO)} z {outline.length}.
        </p>
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <ul className="space-y-2">
            {outline.map((point, i) => (
              <li key={i}>
                <button type="button" className={`option w-full items-start ${checked.includes(i) ? 'option-good' : ''}`} onClick={() => toggle(i)} aria-pressed={checked.includes(i)}>
                  <span className="kbd">{checked.includes(i) ? '✓' : i < 9 ? i + 1 : '·'}</span>
                  <span className="text-left text-sm leading-snug">
                    <Rich text={point} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="card h-fit p-4">
            <p className="label">Tvoje poznámky</p>
            <p className="mt-2 text-sm whitespace-pre-wrap">{notes || 'Žádné.'}</p>
            <p className="label mt-4">⚠️ Chyták</p>
            <p className="mt-1 text-sm">
              <Rich text={topic.trap} />
            </p>
          </div>
        </div>
        <div className="mt-4 flex justify-center">
          <Button variant="fire" onClick={evaluate}>
            Vyhodnotit souboj <Kbd>Enter</Kbd>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl text-center">
      {reward.win && <Confetti pieces={240} />}
      <motion.p className="text-8xl" initial={{ scale: 0.4 }} animate={reward.win ? { scale: 1, rotate: [0, -20, 20, 160] } : { scale: [1, 1.2, 1] }}>
        {reward.win ? '💀' : boss.icon}
      </motion.p>
      <h1 className="mt-3 text-3xl font-black">{reward.win ? 'Boss poražen!' : 'Boss tentokrát přežil'}</h1>
      <p className="mt-1 text-muted">
        {checked.length}/{outline.length} bodů · +{reward.xp} XP · +{reward.coins} 🪙
      </p>
      {checked.length < outline.length && (
        <div className="card mt-5 p-4 text-left text-sm">
          <p className="label mb-2">Tohle ti chybělo</p>
          <ul className="list-disc space-y-1 pl-5">
            {outline.map((point, i) =>
              checked.includes(i) ? null : (
                <li key={i}>
                  <Rich text={point} />
                </li>
              ),
            )}
          </ul>
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button variant="primary" onClick={draw}>
          Další boss <Kbd>Enter</Kbd>
        </Button>
        <Button onClick={() => go({ name: 'topic', topicId: topic.id })}>Projít učivo</Button>
        <Button variant="ghost" onClick={() => go({ name: 'home' })}>
          Domů
        </Button>
      </div>
    </div>
  );
}
