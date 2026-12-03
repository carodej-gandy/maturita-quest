export type SubjectId = 'cjl' | 'pov' | 'das' | 'en';

export type LabKind = 'ipv4' | 'cisco' | 'sql' | 'num';

export interface Question {
  id: string;
  type: 'mc' | 'tf';
  q: string;
  options: string[];
  correct: number;
  explain: string;
}

export interface BookInfo {
  movement: string;
  genre: string;
  setting: string;
  characters: string[];
  composition: string;
  plot: string[];
  idea: string;
  language: string[];
  context: string;
  /** Šablona četby: typ vypravěče. */
  narrator?: string;
  /** Šablona četby: „Je stále aktuální, protože…“ */
  relevance?: string;
  /** Šablona četby: charakter tvorby autora a jeho další díla. */
  authorWork?: string;
}

export interface Extra {
  title: string;
  rows: [string, string][];
}

export interface Topic {
  id: string;
  subject: SubjectId;
  group: string;
  title: string;
  tldr: string;
  /** „Představ si to jako…“ – přirovnání ze života. */
  analogy?: string;
  /** Jak to funguje, krok za krokem. */
  steps?: string[];
  /** Knihy: převyprávěný děj po odstavcích. */
  story?: string[];
  /** Knihy: proč je to dílo důležité. */
  why?: string;
  /** Knihy: na co se ptá komise a jak odpovědět. */
  committee?: string[];
  /** Pojmy přeložené do lidštiny. */
  glossary?: [string, string][];
  /** Klíčové body; **tučně** zvýrazní pojem. */
  points: string[];
  practice: string;
  trap: string;
  book?: BookInfo;
  extras?: Extra[];
  /** Dvojice pro Spojovačku. */
  pairs: [string, string][];
  /** Vzorová osnova pro Potítko; u knih se skládá z karty díla. */
  outline: string[];
  note?: string;
  lab?: LabKind;
  questions: Question[];
}

export interface ItemStat {
  box: number;
  due: string;
  seen: number;
  wrong: number;
}

export interface TopicStat {
  box: number;
  due: string;
  missions: number;
  score: number;
}

export interface DayLog {
  xp: number;
  correct: number;
  wrong: number;
  /** Dokončené mise, sprinty a souboje – počítají se do série. */
  sessions: number;
}

export interface Stats {
  correct: number;
  wrong: number;
  missions: number;
  sprints: number;
  bossWins: number;
  maxCombo: number;
  speedBest: number;
  matchBest: Record<string, number>;
  labSolved: number;
  nightOwl: number;
  earlyBird: number;
  purchases: number;
}

export interface CustomTask {
  id: string;
  phase: string;
  text: string;
}

export type ProjectKind = 'general' | 'film';

/** Co si člověk vybral při prvním spuštění: jeho knížky a jeho maturitní práce. */
export interface Setup {
  /** Id vybraných knih z appky. */
  books: string[];
  projectTitle: string;
  projectKind: ProjectKind;
}

export interface Progress {
  version: 1;
  updatedAt: number;
  xp: number;
  coins: number;
  streak: number;
  bestStreak: number;
  lastActive: string | null;
  freezes: number;
  frozenDays: string[];
  days: Record<string, DayLog>;
  items: Record<string, ItemStat>;
  topics: Record<string, TopicStat>;
  /** Naučená témata: id → den, kdy prošla výkladem i otázkami. */
  learned: Record<string, string>;
  daily: { day: string; topicId: string; done: boolean } | null;
  owned: string[];
  theme: string;
  badge: string | null;
  achievements: Record<string, string>;
  muted: boolean;
  examDate: string;
  project: { done: string[]; awarded: string[]; custom: CustomTask[] };
  /** null = ještě nenastaveno, appka se při startu zeptá. */
  setup: Setup | null;
  stats: Stats;
}
