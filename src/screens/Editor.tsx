// Editor učiva: texty, poznámky a otázky bez zásahu do kódu + export/import JSON.
import { Download, Plus, Save, Search, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, ConfirmButton, Screen } from '../components/ui';
import { SUBJECTS } from '../data';
import { parseTopic } from '../lib/content';
import { uid } from '../lib/random';
import { importText } from '../lib/storage';
import { plural } from '../lib/text';
import { useContent } from '../store/content';
import type { BookInfo, Question, SubjectId, Topic } from '../types';

type Rows = [string, string][];

/** Rozepsané téma, které přežije přepnutí na jinou obrazovku. */
let stash: Topic | null = null;

const lines = (list: string[]) => list.join('\n');
const split = (text: string) => text.split('\n');

const emptyTopic = (subject: SubjectId): Topic => ({
  id: uid(`${subject}-vlastni`),
  subject,
  group: 'Vlastní',
  title: '',
  tldr: '',
  points: [],
  practice: '',
  trap: '',
  pairs: [],
  outline: [],
  questions: [],
});

const emptyBook: BookInfo = { movement: '', genre: '', setting: '', characters: [], composition: '', plot: [], idea: '', language: [], context: '' };

/** Před uložením zahodí prázdné řádky a možnosti; správnou odpověď přemapuje. */
function clean(draft: Topic): Topic {
  const list = (items: string[]) => items.map((s) => s.trim()).filter(Boolean);
  const rows = (items: Rows) => items.filter(([a, b]) => a.trim() && b.trim());
  const questions = draft.questions
    .filter((q) => q.q.trim() || q.options.some((o) => o.trim()))
    .map((q) => {
      const right = q.options[q.correct]?.trim() ?? '';
      const options = list(q.options);
      return { ...q, q: q.q.trim(), options, correct: right ? options.indexOf(right) : -1 };
    });
  return {
    ...draft,
    title: draft.title.trim(),
    ...(draft.steps && { steps: list(draft.steps) }),
    ...(draft.story && { story: list(draft.story) }),
    ...(draft.committee && { committee: list(draft.committee) }),
    ...(draft.glossary && { glossary: rows(draft.glossary) }),
    points: list(draft.points),
    outline: list(draft.outline),
    pairs: rows(draft.pairs),
    extras: draft.extras?.map((e) => ({ ...e, rows: rows(e.rows) })).filter((e) => e.rows.length),
    book: draft.book && { ...draft.book, characters: list(draft.book.characters), plot: list(draft.book.plot), language: list(draft.book.language) },
    questions,
  };
}

function Area({ label, value, onChange, rows = 2, hint }: { label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {hint && <span className="ml-2 text-xs text-muted">{hint}</span>}
      <textarea className="input mt-1 text-sm" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input mt-1 text-sm" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function RowsEditor({ rows, onChange, left, right }: { rows: Rows; onChange: (rows: Rows) => void; left: string; right: string }) {
  const set = (i: number, side: 0 | 1, value: string) =>
    onChange(rows.map((row, j) => (j === i ? ((side === 0 ? [value, row[1]] : [row[0], value]) as [string, string]) : row)));
  return (
    <div className="space-y-1.5">
      {rows.map((row, i) => (
        <div key={i} className="flex gap-1.5">
          <input className="input text-sm" value={row[0]} placeholder={left} aria-label={left} onChange={(e) => set(i, 0, e.target.value)} />
          <input className="input text-sm" value={row[1]} placeholder={right} aria-label={right} onChange={(e) => set(i, 1, e.target.value)} />
          <button type="button" className="px-1 text-muted hover:text-bad" aria-label="Smazat řádek" onClick={() => onChange(rows.filter((_, j) => j !== i))}>
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <Button variant="ghost" onClick={() => onChange([...rows, ['', '']])}>
        <Plus size={14} /> Řádek
      </Button>
    </div>
  );
}

function QuestionEditor({ question, number, onChange, onDelete }: { question: Question; number: number; onChange: (q: Question) => void; onDelete: () => void }) {
  const tf = question.type === 'tf';
  const options = tf ? question.options : [0, 1, 2, 3].map((i) => question.options[i] ?? '');
  const setOption = (i: number, value: string) => onChange({ ...question, options: options.map((o, j) => (j === i ? value : o)) });
  return (
    <div className="rounded-xl border border-line bg-surface-2/50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <strong className="text-sm">
          Otázka {number} · {tf ? 'Pravda / Lež' : 'A/B/C/D'}
        </strong>
        <button type="button" className="text-muted hover:text-bad" aria-label={`Smazat otázku ${number}`} onClick={onDelete}>
          <Trash2 size={16} />
        </button>
      </div>
      <textarea className="input text-sm" rows={2} value={question.q} placeholder="Znění otázky" aria-label="Znění otázky" onChange={(e) => onChange({ ...question, q: e.target.value })} />
      <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {options.map((option, i) => (
          <label key={i} className="flex items-center gap-2">
            <input
              type="radio"
              className="size-4 accent-[var(--good)]"
              name={`correct-${question.id}`}
              checked={question.correct === i}
              onChange={() => onChange({ ...question, options, correct: i })}
              aria-label={`Možnost ${i + 1} je správná`}
            />
            <input className="input text-sm" value={option} readOnly={tf} placeholder={`Možnost ${i + 1}${i > 1 ? ' (nepovinná)' : ''}`} onChange={(e) => setOption(i, e.target.value)} />
          </label>
        ))}
      </div>
      <input className="input mt-2 text-sm" value={question.explain} placeholder="Vysvětlení, proč je to správně" aria-label="Vysvětlení" onChange={(e) => onChange({ ...question, explain: e.target.value })} />
    </div>
  );
}

const Section = ({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) => (
  <details className="card p-4" open={open}>
    <summary className="cursor-pointer font-black">{title}</summary>
    <div className="mt-3 space-y-3">{children}</div>
  </details>
);

export function Editor({ topicId }: { topicId?: string }) {
  const { topics, byId, edited, isBuiltin, saveTopic, resetTopic, importJson, exportAll } = useContent();
  const initial = () => {
    if (stash && (!topicId || topicId === stash.id)) return stash;
    return (topicId && byId[topicId]) || topics[0] || emptyTopic('cjl');
  };
  const [draft, setDraft] = useState<Topic>(initial);
  const [dirty, setDirty] = useState(() => draft === stash);
  const [pending, setPending] = useState<Topic | null>(null);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [subject, setSubject] = useState<SubjectId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [armed, setArmed] = useState(false);

  const change = (patch: Partial<Topic>) => {
    const next = { ...draft, ...patch };
    stash = next;
    setDraft(next);
    setDirty(true);
    setMessage(null);
  };
  const changeBook = (patch: Partial<BookInfo>) => change({ book: { ...(draft.book ?? emptyBook), ...patch } });

  const open = (topic: Topic) => {
    stash = null;
    setDraft(topic);
    setDirty(false);
    setPending(null);
    setArmed(false);
    setMessage(null);
  };
  const select = (topic: Topic) => (dirty ? setPending(topic) : open(topic));

  const save = () => {
    try {
      const topic = parseTopic(clean(draft));
      saveTopic(topic);
      open(topic);
      setMessage({ text: 'Uloženo.' });
    } catch (error) {
      setMessage({ text: (error as Error).message, bad: true });
    }
  };

  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key.toLowerCase() === 's') {
        event.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const failed = (what: string) => (error: unknown) => setMessage({ text: `${what} selhal: ${(error as Error).message}`, bad: true });

  const doImport = async () => {
    const text = await importText();
    if (text === null) return;
    const { changed, errors } = importJson(text);
    stash = null;
    setDirty(false);
    setMessage({
      text: `Import: změněno ${plural(changed, 'téma', 'témata', 'témat')}.${errors.length ? ` Přeskočeno (${errors.length}): ${errors.slice(0, 3).join('; ')}` : ''}`,
      bad: errors.length > 0,
    });
  };

  const doExport = async () => {
    if (await exportAll()) setMessage({ text: 'Exportováno.' });
  };

  // Po importu nebo obnovení ukaž čerstvou verzi otevřeného tématu.
  useEffect(() => {
    if (!dirty && byId[draft.id] && byId[draft.id] !== draft) setDraft(byId[draft.id]);
  }, [byId, dirty, draft]);

  const stored = !!byId[draft.id];
  const needle = query.toLowerCase();
  const list = topics.filter((t) => (subject === 'all' || t.subject === subject) && t.title.toLowerCase().includes(needle));

  const remove = () => {
    resetTopic(draft.id);
    stash = null;
    setDirty(false);
    setArmed(false);
    if (!isBuiltin(draft.id)) open(topics.find((t) => t.id !== draft.id) ?? emptyTopic('cjl'));
    setMessage({ text: isBuiltin(draft.id) ? 'Vráceno do původní podoby.' : 'Téma smazáno.' });
  };

  return (
    <Screen
      title="Editor učiva"
      hint="Uprav texty a otázky, přidej poznámky. Ctrl+S uloží."
      actions={
        <div className="flex gap-2">
          <Button onClick={() => doExport().catch(failed('Export'))}>
            <Download size={16} /> Export JSON
          </Button>
          <Button onClick={() => doImport().catch(failed('Import'))}>
            <Upload size={16} /> Import JSON
          </Button>
        </div>
      }
    >
      <div className="grid items-start gap-4 lg:grid-cols-[16rem_1fr]">
        <aside className="card space-y-2 p-3">
          <select className="input text-sm" value={subject} onChange={(e) => setSubject(e.target.value as SubjectId | 'all')} aria-label="Předmět">
            <option value="all">Všechny předměty</option>
            {(Object.keys(SUBJECTS) as SubjectId[]).map((id) => (
              <option key={id} value={id}>
                {SUBJECTS[id].name}
              </option>
            ))}
          </select>
          <label className="relative block">
            <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input className="input pl-8 text-sm" placeholder="Hledat…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Hledat téma" />
          </label>
          <Button className="w-full" onClick={() => select(emptyTopic(subject === 'all' ? draft.subject : subject))}>
            <Plus size={16} /> Nové téma
          </Button>
          <ul className="max-h-[55vh] overflow-y-auto">
            {list.map((t) => (
              <li key={t.id}>
                <button type="button" className={`navitem w-full text-left text-sm ${t.id === draft.id ? 'navitem-active' : ''}`} onClick={() => select(t)}>
                  <span className="size-2 shrink-0 rounded-full" style={{ background: SUBJECTS[t.subject].color }} />
                  <span className="min-w-0 flex-1 truncate">{t.title}</span>
                  {edited.has(t.id) && <span title="Upravené">✎</span>}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="space-y-3">
          {pending && (
            <div className="card flex flex-wrap items-center gap-3 border-fire p-3">
              <span className="flex-1 text-sm font-bold">Máš neuložené změny v „{draft.title || 'novém tématu'}“.</span>
              <Button variant="bad" onClick={() => open(pending)}>
                Zahodit změny
              </Button>
              <Button onClick={() => setPending(null)}>Zůstat tady</Button>
            </div>
          )}
          <div className="card sticky top-0 z-10 flex flex-wrap items-center gap-3 p-3">
            <Button variant="primary" onClick={save}>
              <Save size={16} /> Uložit
            </Button>
            {dirty && <span className="text-sm text-fire">● neuloženo</span>}
            {message && <span className={`text-sm ${message.bad ? 'text-bad' : 'text-good'}`}>{message.text}</span>}
            <span className="ml-auto flex gap-2">
              {dirty && (
                <Button variant="ghost" onClick={() => open(byId[draft.id] ?? topics[0])}>
                  Vrátit změny
                </Button>
              )}
              {stored && (edited.has(draft.id) || !isBuiltin(draft.id)) && (
                <ConfirmButton
                  armed={armed}
                  onArm={() => setArmed(true)}
                  onConfirm={remove}
                  label={isBuiltin(draft.id) ? 'Obnovit originál' : 'Smazat téma'}
                  confirmLabel="Opravdu?"
                />
              )}
            </span>
          </div>

          <Section title="Výklad od nuly" open>
            <Input label="Název" value={draft.title} onChange={(title) => change({ title })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="label">Předmět</span>
                <select className="input mt-1 text-sm" value={draft.subject} disabled={isBuiltin(draft.id)} onChange={(e) => change({ subject: e.target.value as SubjectId })}>
                  {(Object.keys(SUBJECTS) as SubjectId[]).map((id) => (
                    <option key={id} value={id}>
                      {SUBJECTS[id].name}
                    </option>
                  ))}
                </select>
              </label>
              <Input label="Okruh" value={draft.group} onChange={(group) => change({ group })} />
            </div>
            <Area label="O co jde (1–2 věty)" value={draft.tldr} onChange={(tldr) => change({ tldr })} />
            <Area label="Představ si to jako… (přirovnání)" rows={3} value={draft.analogy ?? ''} onChange={(analogy) => change({ analogy })} />
            <Area label="Krok za krokem" hint="jeden krok na řádek" rows={6} value={lines(draft.steps ?? [])} onChange={(v) => change({ steps: split(v) })} />
            <Area label="Klíčové body" hint="jeden na řádek, **tučně** zvýrazní" rows={5} value={lines(draft.points)} onChange={(v) => change({ points: split(v) })} />
            <p className="label">Slovníček (pojem – lidské vysvětlení)</p>
            <RowsEditor rows={draft.glossary ?? []} onChange={(glossary) => change({ glossary })} left="pojem" right="co to znamená" />
            <Area label="Proč to vědět / praxe" value={draft.practice} onChange={(practice) => change({ practice })} />
            <Area label="Chyták u maturity" value={draft.trap} onChange={(trap) => change({ trap })} />
            <Area label="Moje poznámka" rows={3} value={draft.note ?? ''} onChange={(note) => change({ note })} />
          </Section>

          {(draft.subject === 'cjl' || draft.book) && (
            <Section title="Příběh a karta díla">
              <Area label="Proč je dílo důležité" rows={3} value={draft.why ?? ''} onChange={(why) => change({ why })} />
              <Area label="Převyprávěný děj" hint="odstavce oddělené prázdným řádkem" rows={12} value={(draft.story ?? []).join('\n\n')} onChange={(v) => change({ story: v.split('\n\n') })} />
              <Area label="Na co se ptá komise" hint="jeden řádek: otázka → odpověď" rows={6} value={lines(draft.committee ?? [])} onChange={(v) => change({ committee: split(v) })} />
              <Input label="Autor a směr" value={draft.book?.movement ?? ''} onChange={(movement) => changeBook({ movement })} />
              <Input label="Druh a žánr" value={draft.book?.genre ?? ''} onChange={(genre) => changeBook({ genre })} />
              <Input label="Časoprostor" value={draft.book?.setting ?? ''} onChange={(setting) => changeBook({ setting })} />
              <Area label="Hlavní postavy" hint="jedna na řádek" rows={5} value={lines(draft.book?.characters ?? [])} onChange={(v) => changeBook({ characters: split(v) })} />
              <Input label="Kompozice a vypravěč" value={draft.book?.composition ?? ''} onChange={(composition) => changeBook({ composition })} />
              <Area label="Děj" hint="jeden bod na řádek" rows={6} value={lines(draft.book?.plot ?? [])} onChange={(v) => changeBook({ plot: split(v) })} />
              <Area label="Téma, motivy a hlavní myšlenka" value={draft.book?.idea ?? ''} onChange={(idea) => changeBook({ idea })} />
              <Area label="Jazykové prostředky" hint="jeden na řádek" rows={4} value={lines(draft.book?.language ?? [])} onChange={(v) => changeBook({ language: split(v) })} />
              <Area label="Proč je stále aktuální" value={draft.book?.relevance ?? ''} onChange={(relevance) => changeBook({ relevance })} />
              <Input label="Typ vypravěče" value={draft.book?.narrator ?? ''} onChange={(narrator) => changeBook({ narrator })} />
              <Area label="Tvorba autora a další díla" value={draft.book?.authorWork ?? ''} onChange={(authorWork) => changeBook({ authorWork })} />
              <Area label="Kontext a další díla" value={draft.book?.context ?? ''} onChange={(context) => changeBook({ context })} />
            </Section>
          )}

          <Section title={`Otázky (${draft.questions.length})`} open>
            {draft.questions.map((question, i) => (
              <QuestionEditor
                key={question.id}
                number={i + 1}
                question={question}
                onChange={(next) => change({ questions: draft.questions.map((q, j) => (j === i ? next : q)) })}
                onDelete={() => change({ questions: draft.questions.filter((_, j) => j !== i) })}
              />
            ))}
            <div className="flex gap-2">
              <Button onClick={() => change({ questions: [...draft.questions, { id: uid('q'), type: 'mc', q: '', options: ['', '', '', ''], correct: 0, explain: '' }] })}>
                <Plus size={14} /> Otázka A/B/C/D
              </Button>
              <Button onClick={() => change({ questions: [...draft.questions, { id: uid('q'), type: 'tf', q: '', options: ['Pravda', 'Lež'], correct: 0, explain: '' }] })}>
                <Plus size={14} /> Pravda / Lež
              </Button>
            </div>
          </Section>

          <Section title="Spojovačka, osnova a tabulky">
            <p className="label">Dvojice do Spojovačky (aspoň 3)</p>
            <RowsEditor rows={draft.pairs} onChange={(pairs) => change({ pairs })} left="levá strana" right="pravá strana" />
            <Area label="Osnova k Potítku" hint="jeden bod na řádek; u knih prázdná = složí se z karty díla" rows={6} value={lines(draft.outline)} onChange={(v) => change({ outline: split(v) })} />
            {(draft.extras ?? []).map((extra, i) => (
              <div key={i} className="rounded-xl border border-line p-3">
                <Input label="Název tabulky" value={extra.title} onChange={(title) => change({ extras: draft.extras!.map((e, j) => (j === i ? { ...e, title } : e)) })} />
                <div className="mt-2">
                  <RowsEditor rows={extra.rows} onChange={(rows) => change({ extras: draft.extras!.map((e, j) => (j === i ? { ...e, rows } : e)) })} left="pojem / anglicky" right="význam / česky" />
                </div>
              </div>
            ))}
            <Button onClick={() => change({ extras: [...(draft.extras ?? []), { title: 'Nová tabulka', rows: [['', '']] }] })}>
              <Plus size={14} /> Tabulka
            </Button>
          </Section>
        </div>
      </div>
    </Screen>
  );
}
