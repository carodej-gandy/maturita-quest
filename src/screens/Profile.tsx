// Odznaky, statistiky a nastavení.
import { FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { Button, ConfirmButton, Screen } from '../components/ui';
import { achievements } from '../data/rewards';
import { levelFor, titleFor, TITLES, xpForLevel } from '../lib/xp';
import { useContent } from '../store/content';
import { useGame } from '../store/game';

export function Profile() {
  const { progress, update, reset } = useGame();
  const { topics } = useContent();
  const myBooks = progress.setup?.books ?? [];
  const [armed, setArmed] = useState(false);
  const { stats } = progress;
  const level = levelFor(progress.xp);
  const answered = stats.correct + stats.wrong;
  const questions = topics.flatMap((t) => t.questions);
  const mastered = questions.filter((q) => (progress.items[q.id]?.box ?? 0) >= 2).length;

  const tiles: [string, string | number][] = [
    ['Celkem XP', progress.xp],
    ['Mise', stats.missions],
    ['Sprinty', stats.sprints],
    ['Úspěšnost', answered ? `${Math.round((stats.correct / answered) * 100)} %` : '–'],
    ['Zvládnuté otázky', `${mastered}/${questions.length}`],
    ['Probrané knihy', `${myBooks.filter((id) => progress.topics[id]).length}/${myBooks.length}`],
    ['Nejdelší série', progress.bestStreak],
    ['Největší kombo', stats.maxCombo],
    ['Poražení bossové', stats.bossWins],
  ];

  return (
    <Screen title="Odznaky a statistiky" hint={`Level ${level}: ${titleFor(level)} · do dalšího ${xpForLevel(level + 1) - progress.xp} XP`}>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="text-2xl font-black tabular-nums">{value}</p>
            <p className="text-xs text-muted">{label}</p>
          </div>
        ))}
      </div>

      <h2 className="label mb-3">
        Achievementy ({Object.keys(progress.achievements).length}/{achievements.length})
      </h2>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((a) => {
          const got = progress.achievements[a.id];
          return (
            <div key={a.id} className={`card flex items-center gap-3 p-3 ${got ? 'border-fire!' : 'opacity-55'}`}>
              <span className={`text-3xl ${got ? '' : 'grayscale'}`}>{a.icon}</span>
              <span>
                <strong className="block leading-snug">{a.title}</strong>
                <span className="text-xs text-muted">
                  {a.desc} · {got ? 'odemčeno' : `+${a.coins} 🪙`}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      <h2 className="label mb-3">Cesta titulů</h2>
      <div className="mb-6 flex flex-wrap gap-2">
        {TITLES.map(([from, name]) => (
          <span key={from} className={`chip ${level >= from ? 'border-primary bg-primary/15 font-bold' : 'text-muted'}`}>
            Lvl {from}: {name}
          </span>
        ))}
      </div>

      <h2 className="label mb-3">Nastavení</h2>
      <div className="card space-y-4 p-5">
        <label className="flex flex-wrap items-center gap-3 text-sm">
          Datum začátku didaktických testů
          <input
            type="date"
            className="input w-auto"
            value={progress.examDate}
            onChange={(e) => e.target.value && update((p) => ({ ...p, examDate: e.target.value }))}
          />
        </label>
        <p className="text-sm text-muted">
          Postup se ukládá sám{window.api ? ' do souboru progress.json (a záložně do localStorage).' : ' do localStorage prohlížeče.'}
        </p>
        <div className="flex flex-wrap gap-3">
          {window.api && (
            <Button onClick={() => void window.api?.openDataFolder()}>
              <FolderOpen size={16} /> Otevřít složku s uloženými daty
            </Button>
          )}
          <ConfirmButton
            armed={armed}
            onArm={() => setArmed(true)}
            onConfirm={() => {
              reset();
              setArmed(false);
            }}
            label="Vynulovat postup"
            confirmLabel="Opravdu smazat XP, sérii i statistiky"
          />
        </div>
      </div>
    </Screen>
  );
}
