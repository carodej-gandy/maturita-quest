// Rozložené opakování (Leitnerovy krabičky) + výběr denní mise.
import type { ItemStat, Progress, Question, SubjectId, Topic, TopicStat } from '../types';
import { addDays, diffDays, weekday } from './date';
import { shuffle } from './random';

/** Za kolik dní se položka z dané krabičky vrátí. */
export const INTERVALS = [0, 1, 3, 7, 14, 30];

/** Předmět podle dne v týdnu, index 0 = neděle. */
const WEEK_PLAN: SubjectId[] = ['pov', 'cjl', 'das', 'pov', 'cjl', 'cjl', 'das'];

/** Hlavní předměty. Angličtina má schválně jen malou váhu (do 10 %). */
const MAIN: SubjectId[] = ['cjl', 'das', 'pov'];

/** Každá desátá pětiminutovka je angličtina. */
const ENGLISH_SPRINT_EVERY = 10;

/** Denní mise: plán týdne, angličtina jen jeden pátek ze dvou (asi 7 % dní). */
export function subjectForDay(day: string): SubjectId {
  // 2. 1. 2026 byl pátek, takže se sudé a liché týdny střídají od něj.
  if (weekday(day) === 5 && Math.floor(diffDays('2026-01-02', day) / 7) % 2 === 0) return 'en';
  return WEEK_PLAN[weekday(day)];
}

export function reviewItem(prev: ItemStat | undefined, ok: boolean, today: string): ItemStat {
  const box = ok ? Math.min((prev?.box ?? 0) + 1, INTERVALS.length - 1) : 0;
  return {
    box,
    due: addDays(today, INTERVALS[box]),
    seen: (prev?.seen ?? 0) + 1,
    wrong: (prev?.wrong ?? 0) + (ok ? 0 : 1),
  };
}

export function reviewTopic(prev: TopicStat | undefined, score: number, today: string): TopicStat {
  const old = prev?.box ?? 0;
  const box = score >= 0.8 ? Math.min(old + 1, INTERVALS.length - 1) : score >= 0.5 ? Math.max(old, 1) : Math.max(old - 1, 0);
  // Stejné téma se vrací nejdřív zítra.
  return { box, due: addDays(today, Math.max(1, INTERVALS[box])), missions: (prev?.missions ?? 0) + 1, score };
}

/** Podíl otázek tématu, které teď dělají potíže. */
export function weakness(topic: Topic, progress: Progress): number {
  if (!topic.questions.length) return 0;
  const weak = topic.questions.filter((q) => {
    const stat = progress.items[q.id];
    return stat && stat.box === 0 && stat.wrong > 0;
  });
  return weak.length / topic.questions.length;
}

export function topicPriority(topic: Topic, progress: Progress, today: string, order: number): number {
  const stat = progress.topics[topic.id];
  const weak = weakness(topic, progress);
  if (!stat) return 80 + weak * 40 - order * 0.01;
  const overdue = diffDays(stat.due, today);
  if (overdue >= 0) {
    const struggling = weak > 0 || stat.score < 0.8;
    return (struggling ? 100 + weak * 50 : 50) + Math.min(overdue, 30);
  }
  return overdue + weak * 20;
}

export function pickTopic(
  topics: Topic[],
  progress: Progress,
  subject: SubjectId,
  today: string,
  exclude: string[] = [],
): Topic | undefined {
  // Rozepsané téma bez otázek se do misí neplete.
  const playable = topics.filter((t) => t.questions.length);
  const inSubject = playable.filter((t) => t.subject === subject);
  const free = inSubject.filter((t) => !exclude.includes(t.id));
  const pool = free.length ? free : inSubject.length ? inSubject : playable;
  return pool
    .map((topic, order) => ({ topic, score: topicPriority(topic, progress, today, order) }))
    .sort((a, b) => b.score - a.score)[0]?.topic;
}

/** Kolik naučených témat otevře bleskovku. */
export const SPEEDRUN_UNLOCK = 3;

/** Počet otázek po výkladu. */
export const LESSON_QUESTIONS = 5;

export const learnedTopics = (topics: Topic[], progress: Progress) => topics.filter((t) => progress.learned[t.id]);

/**
 * Co se učit: první nenaučené téma předmětu (pořadí = školní okruhy). Když je předmět hotový,
 * nenaučené téma z dalšího hlavního předmětu; až když je naučené všechno, opakuje se to nejpotřebnější.
 * Angličtina se sama nenabídne, jen když je zrovna na řadě.
 */
export function pickLesson(
  topics: Topic[],
  progress: Progress,
  subject: SubjectId,
  today: string,
  exclude: string[] = [],
): Topic | undefined {
  const fresh = topics.filter((t) => t.questions.length && !progress.learned[t.id] && !exclude.includes(t.id));
  const start = Math.max(0, MAIN.indexOf(subject));
  const rotated = [...MAIN.slice(start), ...MAIN.slice(0, start)];
  for (const wanted of subject === 'en' ? ['en', ...rotated] : rotated) {
    const found = fresh.find((t) => t.subject === wanted);
    if (found) return found;
  }
  return pickTopic(topics, progress, subject, today, exclude);
}

export function dailyTopic(topics: Topic[], progress: Progress, today: string): Topic | undefined {
  return pickLesson(topics, progress, subjectForDay(today), today);
}

/** Další mise navíc: `step` hlavních předmětů dál v kolečku (po angličtině čeština). */
export function nextTopic(topics: Topic[], progress: Progress, today: string, after: Topic, step = 1): Topic | undefined {
  const subject = MAIN[(MAIN.indexOf(after.subject) + step) % MAIN.length];
  return pickLesson(topics, progress, subject, today, [after.id]);
}

/** Pětiminutovka: hlavní předmět, kde jsi zatím nejmíň napřed (a ne zrovna dnešní mise). */
export function sprintTopic(topics: Topic[], progress: Progress, today: string): Topic | undefined {
  const daily = progress.daily?.day === today ? progress.daily.topicId : null;
  const share = (subject: SubjectId) => {
    const all = topics.filter((t) => t.subject === subject && t.questions.length);
    return all.length ? learnedTopics(all, progress).length / all.length : 1;
  };
  const english = progress.stats.sprints % ENGLISH_SPRINT_EVERY === ENGLISH_SPRINT_EVERY - 1;
  const subject = english ? 'en' : [...MAIN].sort((a, b) => share(a) - share(b))[0];
  return pickLesson(topics, progress, subject, today, daily ? [daily] : []);
}

/** Čím nižší číslo, tím dřív položku potřebuju: chyby → nové → po termínu → naučené. */
function urgency(id: string, progress: Progress, today: string): number {
  const stat = progress.items[id];
  if (!stat) return 1;
  if (stat.box === 0) return 0;
  return stat.due <= today ? 2 : 2 + stat.box;
}

export function pickByUrgency<T>(items: T[], idOf: (item: T) => string, progress: Progress, today: string, count: number): T[] {
  const sorted = shuffle(items).sort((a, b) => urgency(idOf(a), progress, today) - urgency(idOf(b), progress, today));
  return shuffle(sorted.slice(0, count));
}

export interface QuizItem {
  question: Question;
  topic: Topic;
}

export const pickQuestions = (items: QuizItem[], progress: Progress, today: string, count: number) =>
  pickByUrgency(items, (item) => item.question.id, progress, today, count);

export const quizItems = (topics: Topic[]): QuizItem[] =>
  topics.flatMap((topic) => topic.questions.map((question) => ({ question, topic })));

export function reconcileStreak(progress: Progress, today: string): Progress {
  const { lastActive, streak, freezes } = progress;
  if (!lastActive || streak === 0) return progress;
  const missed = diffDays(lastActive, today) - 1;
  if (missed <= 0) return progress;
  if (freezes < missed) return { ...progress, streak: 0 };
  const frozen = Array.from({ length: missed }, (_, i) => addDays(lastActive, i + 1));
  return {
    ...progress,
    freezes: freezes - missed,
    frozenDays: [...progress.frozenDays, ...frozen].slice(-60),
    lastActive: addDays(today, -1),
  };
}

export function registerActivity(progress: Progress, today: string): Progress {
  const base = reconcileStreak(progress, today);
  // lastActive v budoucnu = přetočené hodiny; sérii kvůli tomu nerušíme.
  if (base.lastActive && diffDays(base.lastActive, today) <= 0) return base;
  const streak = base.lastActive && diffDays(base.lastActive, today) === 1 ? base.streak + 1 : 1;
  return { ...base, streak, bestStreak: Math.max(base.bestStreak, streak), lastActive: today };
}
