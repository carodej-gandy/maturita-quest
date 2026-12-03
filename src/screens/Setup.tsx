// Moje maturita: výběr knížek z appky a vlastní maturitní práce. Při prvním spuštění se ukáže sama.
import { useState } from 'react';
import { Button, Screen } from '../components/ui';
import { bookIds } from '../data';
import { CETBA, missingRules, RULES, SECTIONS, type Section } from '../data/cetba';
import { PROJECT_KINDS } from '../data/project';
import { useNav } from '../nav';
import { useGame } from '../store/game';
import type { ProjectKind } from '../types';

const FORM_ICON = { próza: '📖', poezie: '🪶', drama: '🎭' };

export function Setup({ first = false }: { first?: boolean }) {
  const go = useNav();
  const { progress, update } = useGame();
  const [picked, setPicked] = useState<Set<string>>(() => new Set(progress.setup?.books ?? []));
  const [title, setTitle] = useState(progress.setup?.projectTitle ?? '');
  const [kind, setKind] = useState<ProjectKind>(progress.setup?.projectKind ?? 'general');

  const toggle = (id: string) =>
    setPicked((now) => {
      const next = new Set(now);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const missing = missingRules([...picked]);

  const save = () => {
    update((p) => ({ ...p, setup: { books: bookIds.filter((id) => picked.has(id)), projectTitle: title.trim(), projectKind: kind } }));
    go({ name: 'home' });
  };

  const body = (
    <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
      <section className="card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black">
            📚 Moje četba k maturitě <span className="text-muted">({picked.size}/{RULES.total})</span>
          </h2>
          <Button variant="ghost" onClick={() => setPicked(new Set())}>
            Zrušit výběr
          </Button>
        </div>
        <p className="mb-2 text-sm text-muted">
          Školní seznam (knihovna SPŠ): vyber {RULES.total} děl. V učení a misích pak budou jen ty – každé má hotový rozbor podle šablony, kvíz a kartičky.
        </p>
        {missing.length ? (
          <ul className="mb-3 rounded-xl border border-fire/50 bg-fire/10 p-3 text-sm">
            <li className="font-bold">Ještě chybí podle pravidel školy:</li>
            {missing.map((m) => (
              <li key={m}>• {m}</li>
            ))}
          </ul>
        ) : (
          <p className="mb-3 rounded-xl border border-good/50 bg-good/10 p-3 text-sm font-bold">✓ Výběr splňuje všechna pravidla školy.</p>
        )}
        {(Object.keys(SECTIONS) as Section[]).map((section) => {
          const items = CETBA.filter((b) => b.section === section);
          const count = items.filter((b) => picked.has(b.id)).length;
          return (
            <div key={section} className="mb-4">
              <h3 className="label mb-1">
                {SECTIONS[section].name} <span className={count >= SECTIONS[section].min ? 'text-good' : 'text-muted'}>({count}, min. {SECTIONS[section].min})</span>
              </h3>
              <ul className="grid gap-0.5 sm:grid-cols-2">
                {items.map((book) => (
                  <li key={book.id}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 hover:bg-surface-2">
                      <input type="checkbox" className="size-5 shrink-0 accent-[var(--good)]" checked={picked.has(book.id)} onChange={() => toggle(book.id)} />
                      <span className="text-sm leading-snug">
                        <span className="font-bold">{book.title}</span> <span className="text-muted">· {book.author} · {FORM_ICON[book.form]} {book.form}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
        <p className="text-sm text-muted">Pravidla: celkem {RULES.total} děl, z každé formy (próza, poezie, drama) aspoň {RULES.perForm}, od jednoho autora nejvýš {RULES.perAuthor}. Ukládat jde i neúplný výběr.</p>
      </section>

      <section className="card h-fit space-y-4 p-5">
        <h2 className="font-black">🎬 Moje maturitní práce</h2>
        <label className="block">
          <span className="label">Název projektu</span>
          <input className="input mt-1" placeholder="např. Webová aplikace pro autoservis" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <fieldset className="space-y-2">
          <legend className="label mb-1">Druh projektu (podle toho se nabídnou milníky)</legend>
          {(Object.keys(PROJECT_KINDS) as ProjectKind[]).map((id) => (
            <label key={id} className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${kind === id ? 'border-primary bg-primary/10' : 'border-line'}`}>
              <input type="radio" name="kind" className="mt-1 accent-[var(--primary)]" checked={kind === id} onChange={() => setKind(id)} />
              <span>
                <span className="block font-bold">{PROJECT_KINDS[id].label}</span>
                <span className="text-sm text-muted">{PROJECT_KINDS[id].hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <p className="text-sm text-muted">Vlastní úkoly si pak přidáš přímo v Maturitní práci.</p>
        <Button variant="primary" className="w-full" onClick={save}>
          {first ? 'Uložit a začít' : 'Uložit'}
        </Button>
      </section>
    </div>
  );

  if (!first) return <Screen title="Moje maturita" hint="Tvoje knížky a tvoje maturitní práce. Změnit to jde kdykoli.">{body}</Screen>;

  return (
    <main className="h-screen overflow-y-auto px-6 py-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-black">
          Vítej v <span className="text-primary">Maturita Quest</span> <span className="text-accent">2027</span> 👋
        </h1>
        <p className="mt-1 mb-6 text-muted">Než začneš: vyber si knížky ze svého seznamu a napiš, co děláš za maturitní práci. Dá se to kdykoli změnit v menu „Moje maturita“.</p>
        {body}
      </div>
    </main>
  );
}
