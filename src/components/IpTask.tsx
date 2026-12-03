// Generovaný příklad IPv4/CIDR s postupem řešení.
import { motion } from 'framer-motion';
import { useState, type FormEvent } from 'react';
import { analyze, explain, formatIp, parseIp, randomTask, type Difficulty } from '../lib/ipv4';
import { useGame } from '../store/game';
import { Button, Kbd, Rich } from './ui';

type Field = 'mask' | 'network' | 'broadcast' | 'first' | 'last' | 'hosts';

const LABELS: Record<Field, string> = {
  mask: 'Maska podsítě',
  network: 'Adresa sítě',
  broadcast: 'Broadcast',
  first: 'První host',
  last: 'Poslední host',
  hosts: 'Počet použitelných hostů',
};

const FIELDS: Field[] = ['mask', 'network', 'broadcast', 'first', 'last', 'hosts'];

export function IpTask({ difficulty, onNext }: { difficulty: Difficulty; onNext: () => void }) {
  const { answer, dontKnow, reward, update } = useGame();
  const [task] = useState(() => randomTask(difficulty));
  const [values, setValues] = useState<Partial<Record<Field, string>>>({});
  const [checked, setChecked] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);

  const result = analyze(task.ip, task.prefix);
  const fields = FIELDS;
  const expected = (f: Field) => (f === 'hosts' ? String(result.hosts) : formatIp(result[f]));
  const isRight = (f: Field) => {
    const raw = values[f]?.trim() ?? '';
    return f === 'hosts' ? raw.replace(/\s/g, '') === String(result.hosts) : parseIp(raw) === result[f];
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (checked) return;
    const right = fields.filter(isRight).length;
    const all = right === fields.length;
    setChecked(true);
    answer(null, all, 30);
    if (!all && right) reward(right * 4);
    if (all) update((p) => ({ ...p, stats: { ...p.stats, labSolved: p.stats.labSolved + 1 } }));
  };

  const giveUp = () => {
    dontKnow(null);
    setGaveUp(true);
    setChecked(true);
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="card p-5">
        <p className="label">Zadání</p>
        <p className="font-mono text-3xl font-black text-accent">
          {formatIp(task.ip)}/{task.prefix}
        </p>
        <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={submit}>
          {fields.map((f, i) => (
            <label key={f} className="block">
              <span className="label">{LABELS[f]}</span>
              <input
                className={`input mt-1 font-mono ${gaveUp ? 'border-accent' : checked ? (isRight(f) ? 'border-good' : 'border-bad') : ''}`}
                value={values[f] ?? ''}
                onChange={(e) => setValues({ ...values, [f]: e.target.value })}
                readOnly={checked}
                autoFocus={i === 0}
                inputMode="numeric"
                autoComplete="off"
                spellCheck={false}
              />
              {checked && !isRight(f) && <span className="mt-1 block font-mono text-sm text-good">→ {expected(f)}</span>}
            </label>
          ))}
          {!checked && (
            <>
              <Button type="submit" variant="primary" className="sm:col-span-2">
                Zkontrolovat <Kbd>Enter</Kbd>
              </Button>
              <Button variant="ghost" className="sm:col-span-2" onClick={giveUp}>
                🤷 Nevím – ukaž postup krok za krokem
              </Button>
            </>
          )}
        </form>
      </div>
      {checked && (
        <motion.div className="card mt-4 p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <p className="font-black">{!gaveUp && fields.every(isRight) ? '✅ Všechno správně!' : '🧠 Takhle se to počítá:'}</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {explain(task.ip, task.prefix).map((step, i) => (
              <li key={i}>
                <Rich text={step} />
              </li>
            ))}
          </ol>
          <Button variant="primary" className="mt-4" onClick={onNext} autoFocus>
            Další <Kbd>Enter</Kbd>
          </Button>
        </motion.div>
      )}
    </div>
  );
}
