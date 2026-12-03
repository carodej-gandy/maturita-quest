// Zkratky pro psaní učiva. Správná odpověď je vždy první - v aplikaci se pořadí míchá.
import type { Question, Topic } from '../types';

type Draft = Omit<Question, 'id'>;

export const mc = (q: string, options: string[], explain: string): Draft => ({ type: 'mc', q, options, correct: 0, explain });

export const tf = (q: string, truth: boolean, explain: string): Draft => ({
  type: 'tf',
  q,
  options: ['Pravda', 'Lež'],
  correct: truth ? 0 : 1,
  explain,
});

export function topic(data: Omit<Topic, 'questions' | 'outline'> & { outline?: string[]; questions: Draft[] }): Topic {
  return { outline: [], ...data, questions: data.questions.map((q, i) => ({ ...q, id: `${data.id}-q${i + 1}` })) };
}
