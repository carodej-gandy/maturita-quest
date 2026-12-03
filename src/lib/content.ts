// Úpravy z editoru se skládají přes vestavěné učivo; export/import jde přes JSON.
import type { BookInfo, Extra, Question, SubjectId, Topic } from '../types';
import { uid } from './random';

export const SUBJECT_IDS: SubjectId[] = ['cjl', 'pov', 'das', 'en'];
const LABS = ['ipv4', 'cisco', 'sql', 'num'];

export function mergeTopics(builtin: Topic[], overrides: Topic[]): Topic[] {
  const changed = new Map(overrides.map((t) => [t.id, t]));
  const builtinIds = new Set(builtin.map((t) => t.id));
  // Starší úprava nemá novější sekce (přirovnání, příběh…) – ty doplní originál.
  return [
    ...builtin.map((t) => (changed.has(t.id) ? { ...t, ...changed.get(t.id) } : t)),
    ...overrides.filter((t) => !builtinIds.has(t.id)),
  ];
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown) => (typeof v === 'string' ? v : '');
const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : []);
const rows = (v: unknown): [string, string][] =>
  Array.isArray(v)
    ? v.filter((r) => Array.isArray(r) && r.length === 2).map((r) => [String(r[0]), String(r[1])] as [string, string])
    : [];

function parseQuestion(raw: unknown, where: string): Question {
  if (!isObject(raw)) throw new Error(`${where}: otázka není objekt`);
  const q = text(raw.q).trim();
  const options = list(raw.options);
  const correct = raw.correct;
  if (!q) throw new Error(`${where}: otázce chybí text`);
  if (options.length < 2 || options.length > 4) throw new Error(`${where}: „${q}“ potřebuje 2–4 možnosti`);
  if (typeof correct !== 'number' || !Number.isInteger(correct) || correct < 0 || correct >= options.length)
    throw new Error(`${where}: „${q}“ nemá platnou správnou odpověď`);
  return {
    id: text(raw.id) || uid('q'),
    type: raw.type === 'tf' ? 'tf' : 'mc',
    q,
    options,
    correct,
    explain: text(raw.explain),
  };
}

function parseBook(raw: unknown): BookInfo | undefined {
  if (!isObject(raw)) return undefined;
  return {
    movement: text(raw.movement),
    genre: text(raw.genre),
    setting: text(raw.setting),
    characters: list(raw.characters),
    composition: text(raw.composition),
    plot: list(raw.plot),
    idea: text(raw.idea),
    language: list(raw.language),
    context: text(raw.context),
    ...(text(raw.narrator) && { narrator: text(raw.narrator) }),
    ...(text(raw.relevance) && { relevance: text(raw.relevance) }),
    ...(text(raw.authorWork) && { authorWork: text(raw.authorWork) }),
  };
}

/** Ověří a doplní téma z JSONu; při chybě vyhodí Error s popisem pro člověka. */
export function parseTopic(raw: unknown): Topic {
  if (!isObject(raw)) throw new Error('Téma není objekt');
  const id = text(raw.id).trim();
  const title = text(raw.title).trim();
  const where = title || id || 'téma';
  if (!id) throw new Error(`${where}: chybí id`);
  if (!title) throw new Error(`${where}: chybí název`);
  if (!SUBJECT_IDS.includes(raw.subject as SubjectId)) throw new Error(`${where}: předmět musí být ${SUBJECT_IDS.join(', ')}`);
  const extras: Extra[] = Array.isArray(raw.extras)
    ? raw.extras.filter(isObject).map((e) => ({ title: text(e.title), rows: rows(e.rows) }))
    : [];
  return {
    id,
    subject: raw.subject as SubjectId,
    group: text(raw.group) || 'Vlastní',
    title,
    tldr: text(raw.tldr),
    // Sekce výkladu: když v JSONu klíč je (i prázdný), platí; když chybí, doplní ho originál.
    ...('analogy' in raw && { analogy: text(raw.analogy) }),
    ...('steps' in raw && { steps: list(raw.steps) }),
    ...('story' in raw && { story: list(raw.story) }),
    ...('why' in raw && { why: text(raw.why) }),
    ...('committee' in raw && { committee: list(raw.committee) }),
    ...('glossary' in raw && { glossary: rows(raw.glossary) }),
    points: list(raw.points),
    practice: text(raw.practice),
    trap: text(raw.trap),
    ...(parseBook(raw.book) && { book: parseBook(raw.book) }),
    ...(extras.length && { extras }),
    pairs: rows(raw.pairs),
    outline: list(raw.outline),
    ...(text(raw.note) && { note: text(raw.note) }),
    ...(LABS.includes(raw.lab as string) && { lab: raw.lab as Topic['lab'] }),
    questions: Array.isArray(raw.questions) ? raw.questions.map((q) => parseQuestion(q, where)) : [],
  };
}

/** Shodnost bez ohledu na pořadí klíčů. */
export function sameTopic(a: Topic, b: Topic): boolean {
  const stable = (value: unknown): string =>
    JSON.stringify(value, (_key, v) => (isObject(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
  return stable(parseTopic(a)) === stable(parseTopic(b));
}

export function exportJson(topics: Topic[]): string {
  return JSON.stringify({ app: 'maturita-quest', version: 1, topics }, null, 2);
}

export function parseImport(json: string): { topics: Topic[]; errors: string[] } {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { topics: [], errors: ['Soubor není platný JSON.'] };
  }
  const items = Array.isArray(data) ? data : isObject(data) && Array.isArray(data.topics) ? data.topics : null;
  if (!items) return { topics: [], errors: ['V souboru chybí pole „topics“.'] };
  const topics: Topic[] = [];
  const errors: string[] = [];
  for (const item of items) {
    try {
      topics.push(parseTopic(item));
    } catch (error) {
      errors.push((error as Error).message);
    }
  }
  return { topics, errors };
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  detail: string;
  topic: Topic;
}

export function cardsFor(topic: Topic): Flashcard[] {
  const fromQuestions = topic.questions.map((q) => ({
    id: q.id,
    front: q.type === 'tf' ? `Pravda, nebo lež?\n${q.q}` : q.q,
    back: q.options[q.correct],
    detail: q.explain,
    topic,
  }));
  const book = topic.book;
  const facts: [string, string][] = book
    ? [
        ['Autor a směr', book.movement],
        ['Druh a žánr', book.genre],
        ['Časoprostor', book.setting],
        ['Hlavní postavy', book.characters.join('\n')],
        ['Téma, motivy a myšlenka', book.idea],
        ['Proč je dílo stále aktuální', book.relevance ?? ''],
        ['Typ vypravěče', book.narrator ?? ''],
        ['Tvorba autora a další díla', book.authorWork ?? ''],
        ['Jazykové prostředky', book.language.join(', ')],
      ]
    : (topic.extras ?? []).flatMap((e) =>
        // U angličtiny se ptáme česky a chceme anglickou odpověď.
        e.rows.map(([a, b]): [string, string] => (topic.subject === 'en' ? [b, a] : [a, b])),
      );
  const fromFacts = facts
    .filter(([, back]) => back)
    .map(([label, back], i) => ({ id: `${topic.id}-card${i}`, front: book ? `${label}?` : label, back, detail: '', topic }));
  const fromGlossary = (topic.glossary ?? []).map(([term, meaning], i) => ({
    id: `${topic.id}-pojem${i}`,
    front: `Co znamená „${term}“?`,
    back: meaning,
    detail: '',
    topic,
  }));
  return [...fromQuestions, ...fromFacts, ...fromGlossary];
}

export function outlineFor(topic: Topic): string[] {
  if (topic.outline.length) return topic.outline;
  const b = topic.book;
  if (!b) return topic.points;
  return [
    `**Autor a směr:** ${b.movement}`,
    `**Druh a žánr:** ${b.genre}`,
    `**Časoprostor:** ${b.setting}`,
    `**Téma, motivy a myšlenka:** ${b.idea}`,
    ...(b.relevance ? [`**Stále aktuální, protože:** ${b.relevance}`] : []),
    `**Kompozice a vypravěč:** ${b.composition}${b.narrator ? ` Vypravěč: ${b.narrator}` : ''}`,
    `**Postavy:** ${b.characters.join('; ')}`,
    `**Děj (zasazení úryvku):** ${b.plot.join(' → ')}`,
    `**Jazykové prostředky:** ${b.language.join(', ')}`,
    ...(b.authorWork ? [`**Tvorba autora:** ${b.authorWork}`] : []),
    `**Kontext a další díla:** ${b.context}`,
  ];
}
