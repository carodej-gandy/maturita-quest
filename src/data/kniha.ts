// Zkratka pro knihu ze školního seznamu četby. Oddíl (skupinu) doplní index.ts podle cetba.ts.
import type { BookInfo, Question } from '../types';
import { topic } from './make';

export interface Kniha {
  title: string;
  tldr: string;
  why: string;
  story: string[];
  points: string[];
  practice: string;
  trap: string;
  book: BookInfo;
  glossary: [string, string][];
  committee: string[];
  pairs: [string, string][];
  questions: Omit<Question, 'id'>[];
}

export const kniha = (slug: string, k: Kniha) => topic({ id: `cjl-${slug}`, subject: 'cjl', group: '', ...k });
