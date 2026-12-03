// Tracker praktické maturitní práce. XP za milník se dává jen jednou.
import { motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Confetti } from '../components/Fx';
import { Bar, Button, Screen } from '../components/ui';
import { PROJECT_KINDS, type Phase } from '../data/project';
import { uid } from '../lib/random';
import { sound } from '../lib/sound';
import { useNav } from '../nav';
import { useGame } from '../store/game';

const CUSTOM_XP = 40;

function PhaseCard({ phase, onCelebrate }: { phase: Phase; onCelebrate: () => void }) {
  const { progress, update, reward } = useGame();
  const [text, setText] = useState('');
  const { done, awarded, custom } = progress.project;
  const own = custom.filter((t) => t.phase === phase.id);
  const items = [...phase.milestones, ...own.map((t) => ({ id: t.id, text: t.text, xp: CUSTOM_XP }))];
  const count = items.filter((m) => done.includes(m.id)).length;
  // Fáze nese číslo měsíce na konci id (f-12, g-01).
  const now = phase.id.endsWith(`-${String(new Date().getMonth() + 1).padStart(2, '0')}`);

  const toggle = (id: string, xp: number) => {
    const isDone = done.includes(id);
    const first = !isDone && !awarded.includes(id);
    update((p) => ({
      ...p,
      project: {
        ...p.project,
        done: isDone ? p.project.done.filter((x) => x !== id) : [...p.project.done, id],
        awarded: first ? [...p.project.awarded, id] : p.project.awarded,
      },
    }));
    if (first) {
      reward(xp, Math.round(xp / 10));
      sound.coin();
      if (count + 1 === items.length) {
        sound.victory();
        onCelebrate();
      }
    }
  };

  const add = (event: FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    update((p) => ({ ...p, project: { ...p.project, custom: [...p.project.custom, { id: uid('task'), phase: phase.id, text: value }] } }));
    setText('');
  };

  const remove = (id: string) =>
    update((p) => ({
      ...p,
      project: { ...p.project, custom: p.project.custom.filter((t) => t.id !== id), done: p.project.done.filter((x) => x !== id) },
    }));

  return (
    <div className={`card p-5 ${count === items.length ? 'border-good!' : now ? 'border-primary!' : ''}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-black">
          {phase.icon} {phase.title}
          {now && <span className="ml-2 text-xs text-primary">← teď</span>}
        </h2>
        <span className="text-sm text-muted tabular-nums">
          {count}/{items.length}
        </span>
      </div>
      <Bar value={count / items.length} color={count === items.length ? 'var(--good)' : 'var(--primary)'} />
      <ul className="mt-3 space-y-1">
        {items.map((m) => {
          const checked = done.includes(m.id);
          const mine = m.id.startsWith('task-');
          return (
            <li key={m.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-surface-2">
              <label className="flex flex-1 cursor-pointer items-center gap-3">
                <input type="checkbox" className="size-5 accent-[var(--good)]" checked={checked} onChange={() => toggle(m.id, m.xp)} />
                <motion.span className={`text-sm leading-snug ${checked ? 'text-muted line-through' : ''}`} animate={{ x: checked ? 3 : 0 }}>
                  {m.text}
                </motion.span>
              </label>
              <span className="text-xs text-muted">{m.xp} XP</span>
              {mine && (
                <button type="button" className="text-muted hover:text-bad" aria-label={`Smazat úkol ${m.text}`} onClick={() => remove(m.id)}>
                  <Trash2 size={14} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <form className="mt-3 flex gap-2" onSubmit={add}>
        <input className="input text-sm" placeholder="Vlastní úkol…" value={text} onChange={(e) => setText(e.target.value)} aria-label={`Nový úkol: ${phase.title}`} />
        <Button type="submit" variant="ghost" aria-label="Přidat úkol">
          <Plus size={16} />
        </Button>
      </form>
    </div>
  );
}

export function Project() {
  const { progress } = useGame();
  const go = useNav();
  const [party, setParty] = useState(0);
  const { done, custom } = progress.project;
  const kind = PROJECT_KINDS[progress.setup?.projectKind ?? 'general'];
  const phases = kind.phases;
  const ownIds = custom.filter((t) => phases.some((p) => p.id === t.phase)).map((t) => t.id);
  const ids = [...phases.flatMap((p) => p.milestones.map((m) => m.id)), ...ownIds];
  const count = ids.filter((id) => done.includes(id)).length;

  return (
    <Screen
      title={`Maturitní práce: ${progress.setup?.projectTitle || 'můj projekt'}`}
      hint={`${kind.hint} Za každý milník XP a mince.`}
      actions={
        <Button variant="ghost" onClick={() => go({ name: 'setup' })}>
          Změnit projekt
        </Button>
      }
    >
      {party > 0 && <Confetti key={party} />}
      <div className="card mb-4 p-5">
        <div className="mb-2 flex justify-between text-sm font-bold">
          <span>Celkový postup</span>
          <span className="tabular-nums">{Math.round((count / ids.length) * 100)} %</span>
        </div>
        <Bar value={count / ids.length} color="var(--accent)" className="h-4" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {phases.map((phase) => (
          <PhaseCard key={phase.id} phase={phase} onCelebrate={() => setParty((p) => p + 1)} />
        ))}
      </div>
    </Screen>
  );
}
