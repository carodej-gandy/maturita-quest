// IT & sítě lab: IPv4/CIDR, Cisco CLI, PostgreSQL a převody soustav.
import { motion } from 'framer-motion';
import { useRef, useState, type FormEvent } from 'react';
import { IpTask } from '../components/IpTask';
import { Button, Kbd, Rich, Screen } from '../components/ui';
import { ciscoTasks, sqlTasks, type FillTask } from '../data/cli';
import { BASE_NAMES, explainNumber, inBase, matchesNumber, randomNumberTask, type Difficulty } from '../lib/ipv4';
import { shuffle } from '../lib/random';
import { useNav } from '../nav';
import { useContent } from '../store/content';
import { useGame } from '../store/game';
import type { LabKind } from '../types';

const TABS: { id: LabKind; label: string }[] = [
  { id: 'ipv4', label: 'IPv4 / CIDR' },
  { id: 'cisco', label: 'Cisco CLI' },
  { id: 'sql', label: 'PostgreSQL' },
  { id: 'num', label: 'Číselné soustavy' },
];

const normalize = (text: string) => text.trim().replace(/\s+/g, ' ').replace(/;$/, '').toLowerCase();

function useSolved() {
  const { answer, update } = useGame();
  return (ok: boolean) => {
    answer(null, ok, 12);
    if (ok) update((p) => ({ ...p, stats: { ...p.stats, labSolved: p.stats.labSolved + 1 } }));
  };
}

/** Lekce, která daný typ úloh vysvětluje od nuly. */
const LESSONS: Record<LabKind, string> = { ipv4: 'das-subnet', cisco: 'das-cisco', sql: 'pov-db-dml', num: 'pov-soustavy' };

type Outcome = 'good' | 'bad' | 'idk';

function Feedback({ outcome, right, children, onNext }: { outcome: Outcome; right: string; children: React.ReactNode; onNext: () => void }) {
  const tone = outcome === 'good' ? 'border-good bg-good/10' : outcome === 'bad' ? 'border-bad bg-bad/10' : 'border-accent bg-accent/10';
  return (
    <motion.div className={`mt-4 rounded-2xl border p-4 ${tone}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <p className={`font-black ${outcome === 'good' ? 'text-good' : outcome === 'bad' ? 'text-bad' : 'text-accent'}`}>
        {outcome === 'good' ? '✅ Správně!' : outcome === 'bad' ? `❌ Správně: ${right}` : `💡 Správně je: ${right}`}
      </p>
      <div className="mt-1 text-sm">{children}</div>
      <Button variant="primary" className="mt-3" onClick={onNext} autoFocus>
        Další <Kbd>Enter</Kbd>
      </Button>
    </motion.div>
  );
}

function FillGame({ tasks }: { tasks: FillTask[] }) {
  const solved = useSolved();
  const { dontKnow } = useGame();
  const deck = useRef<FillTask[]>([]);
  const draw = () => {
    if (!deck.current.length) deck.current = shuffle(tasks);
    return deck.current.pop()!;
  };
  const [task, setTask] = useState<FillTask>(draw);
  const [value, setValue] = useState('');
  const [result, setResult] = useState<Outcome | null>(null);
  const [before, after] = task.prompt.split('___');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (result !== null || !value.trim()) return;
    const ok = task.answers.some((a) => normalize(a) === normalize(value));
    setResult(ok ? 'good' : 'bad');
    solved(ok);
  };

  const giveUp = () => {
    dontKnow(null);
    setResult('idk');
  };

  const next = () => {
    setTask(draw());
    setValue('');
    setResult(null);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <form className="card p-5" onSubmit={submit}>
        <p className="font-bold">{task.task}</p>
        <div className="terminal mt-3">
          <span>{before}</span>
          <input
            key={task.id}
            className="terminal-input"
            style={{ width: `${Math.max(8, task.answers[0].length + 3)}ch` }}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            readOnly={result !== null}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            aria-label="Doplň chybějící část příkazu"
          />
          <span>{after}</span>
        </div>
        {result === null && (
          <div className="mt-4 flex flex-wrap gap-3">
            <Button type="submit" variant="primary">
              Zkontrolovat <Kbd>Enter</Kbd>
            </Button>
            <Button variant="ghost" onClick={giveUp}>
              🤷 Nevím – ukaž vysvětlení
            </Button>
          </div>
        )}
      </form>
      {result !== null && (
        <Feedback outcome={result} right={task.answers[0]} onNext={next}>
          <p>{task.explain}</p>
          <p className="mt-2 font-mono text-accent">
            {before}
            {task.answers[0]}
            {after}
          </p>
        </Feedback>
      )}
    </div>
  );
}

function NumberGame() {
  const solved = useSolved();
  const { dontKnow } = useGame();
  const [task, setTask] = useState(randomNumberTask);
  const [value, setValue] = useState('');
  const [result, setResult] = useState<Outcome | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (result !== null || !value.trim()) return;
    const ok = matchesNumber(value, task.value, task.to);
    setResult(ok ? 'good' : 'bad');
    solved(ok);
  };

  const giveUp = () => {
    dontKnow(null);
    setResult('idk');
  };

  const next = () => {
    setTask(randomNumberTask());
    setValue('');
    setResult(null);
  };

  return (
    <div className="mx-auto max-w-xl">
      <form className="card p-5 text-center" onSubmit={submit}>
        <p className="label">
          Převeď z {BASE_NAMES[task.from]} do {BASE_NAMES[task.to]} soustavy
        </p>
        <p className="my-3 font-mono text-4xl font-black text-accent">{inBase(task.value, task.from)}</p>
        <input
          key={`${task.value}-${task.from}-${task.to}`}
          className="input text-center font-mono text-2xl"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          readOnly={result !== null}
          autoFocus
          autoComplete="off"
          spellCheck={false}
          aria-label="Výsledek"
        />
        {result === null && (
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button type="submit" variant="primary">
              Zkontrolovat <Kbd>Enter</Kbd>
            </Button>
            <Button variant="ghost" onClick={giveUp}>
              🤷 Nevím – ukaž postup
            </Button>
          </div>
        )}
      </form>
      {result !== null && (
        <Feedback outcome={result} right={inBase(task.value, task.to)} onNext={next}>
          {explainNumber(task).map((step, i) => (
            <p key={i}>
              <Rich text={step} />
            </p>
          ))}
        </Feedback>
      )}
    </div>
  );
}

export function Lab({ kind }: { kind?: LabKind }) {
  const go = useNav();
  const { byId } = useContent();
  const { progress } = useGame();
  const [tab, setTab] = useState<LabKind>(kind ?? 'ipv4');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [serial, setSerial] = useState(0);
  const lesson = byId[LESSONS[tab]];

  return (
    <Screen title="IT & sítě lab" hint="Počítej a piš příkazy z hlavy. Nevíš? Klikni na „Nevím“ nebo si dej nejdřív lekci.">
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={`tab ${tab === t.id ? 'tab-active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {lesson && (
        <div className={`mb-4 flex flex-wrap items-center gap-3 rounded-xl border p-3 text-sm ${progress.learned[lesson.id] ? 'border-line' : 'border-fire bg-fire/10'}`}>
          <span className="flex-1">
            {progress.learned[lesson.id] ? '✓ Lekci k tomuhle máš naučenou.' : '📘 Tohle ses ještě neučil – nejdřív si dej lekci od nuly.'}
          </span>
          <Button onClick={() => go({ name: 'mission', topicId: lesson.id })}>Nauč mě to: {lesson.title}</Button>
        </div>
      )}
      {tab === 'ipv4' && (
        <>
          <div className="mb-4 flex justify-center gap-2 text-sm">
            {(
              [
                ['easy', 'Lehké /8 /16 /24'],
                ['medium', 'Střední /25–/30'],
                ['hard', 'Těžké /17–/23'],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" className={`chip ${difficulty === id ? 'border-primary bg-primary/20 font-bold' : ''}`} onClick={() => setDifficulty(id)}>
                {label}
              </button>
            ))}
          </div>
          <IpTask key={`${difficulty}-${serial}`} difficulty={difficulty} onNext={() => setSerial((s) => s + 1)} />
        </>
      )}
      {tab === 'cisco' && <FillGame key="cisco" tasks={ciscoTasks} />}
      {tab === 'sql' && <FillGame key="sql" tasks={sqlTasks} />}
      {tab === 'num' && <NumberGame />}
    </Screen>
  );
}
