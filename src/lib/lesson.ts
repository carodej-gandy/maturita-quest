// Text výukové karty bez Reactu – pro odhad času čtení a kontrolu dat.
import type { Topic } from '../types';

/** Všechno, co se na výukovém listu čte. */
export function lessonText(topic: Topic): string {
  const book = topic.book;
  return [
    topic.title,
    topic.tldr,
    topic.analogy,
    topic.why,
    ...(topic.story ?? []),
    ...(topic.steps ?? []),
    ...topic.points,
    ...(book ? [book.movement, book.genre, book.setting, ...book.characters, book.composition, ...book.plot, book.idea, ...book.language, book.context] : []),
    ...(topic.extras ?? []).flatMap((e) => [e.title, ...e.rows.flat()]),
    ...(topic.glossary ?? []).flat(),
    ...(topic.committee ?? []),
    topic.practice,
    topic.trap,
  ]
    .filter(Boolean)
    .join('\n');
}

/** Hrubý odhad: asi 180 slov za minutu. */
export const readingMinutes = (topic: Topic) => Math.max(1, Math.round(lessonText(topic).split(/\s+/).length / 180));
