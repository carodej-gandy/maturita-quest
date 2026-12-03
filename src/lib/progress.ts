import { ORIGINAL_BOOKS } from '../data/cetba';
import type { DayLog, Progress } from '../types';

export function defaultProgress(): Progress {
  return {
    version: 1,
    updatedAt: 0,
    xp: 0,
    coins: 0,
    streak: 0,
    bestStreak: 0,
    lastActive: null,
    freezes: 1,
    frozenDays: [],
    days: {},
    items: {},
    topics: {},
    learned: {},
    daily: null,
    owned: ['midnight'],
    theme: 'midnight',
    badge: null,
    achievements: {},
    muted: false,
    // Didaktické testy jaro 2027 začínají 3. 5. (maturita.cermat.gov.cz).
    examDate: '2027-05-03',
    project: { done: [], awarded: [], custom: [] },
    setup: null,
    stats: {
      correct: 0,
      wrong: 0,
      missions: 0,
      sprints: 0,
      bossWins: 0,
      maxCombo: 0,
      speedBest: 0,
      matchBest: {},
      labSolved: 0,
      nightOwl: 0,
      earlyBird: 0,
      purchases: 0,
    },
  };
}

/** Doplní chybějící pole u starších nebo ručně upravených souborů. */
export function hydrate(saved: Partial<Progress> | null): Progress {
  const base = defaultProgress();
  if (!saved) return base;
  return {
    ...base,
    ...saved,
    // Soubor ze starší verze appky (bez výběru) patří původnímu autorovi: jeho 21 knih a hororový film.
    setup: saved.setup === undefined ? { books: [...ORIGINAL_BOOKS], projectTitle: 'Hororový minifilm v Blenderu', projectKind: 'film' } : saved.setup,
    project: { ...base.project, ...saved.project },
    stats: { ...base.stats, ...saved.stats },
  };
}

export function logDay(progress: Progress, day: string, add: Partial<DayLog>): Progress['days'] {
  const now = progress.days[day] ?? { xp: 0, correct: 0, wrong: 0, sessions: 0 };
  return {
    ...progress.days,
    [day]: {
      xp: now.xp + (add.xp ?? 0),
      correct: now.correct + (add.correct ?? 0),
      wrong: now.wrong + (add.wrong ?? 0),
      sessions: now.sessions + (add.sessions ?? 0),
    },
  };
}
