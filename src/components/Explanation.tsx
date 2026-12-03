// Vysvětlení po odpovědi: správná odpověď, proč, princip tématu a celý výklad na dosah.
import { motion } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import type { QuizItem } from '../lib/srs';
import { LessonBody } from './Lesson';
import { Rich } from './ui';

export type Verdict = 'good' | 'bad' | 'idk';

export function Explanation({ item, verdict, children }: { item: QuizItem; verdict: Verdict; children: ReactNode }) {
  const { question, topic } = item;
  const [open, setOpen] = useState(false);
  const answer = question.options[question.correct];
  const principle = topic.analogy ?? topic.tldr;
  const tone = verdict === 'good' ? 'border-good bg-good/10' : verdict === 'bad' ? 'border-bad bg-bad/10' : 'border-accent bg-accent/10';

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`mt-5 rounded-2xl border p-4 ${tone}`}>
      <p className={`font-black ${verdict === 'good' ? 'text-good' : verdict === 'bad' ? 'text-bad' : 'text-accent'}`}>
        {verdict === 'good' ? '✅ Správně!' : verdict === 'bad' ? `❌ Správně je: ${answer}` : `💡 Správná odpověď: ${answer}`}
      </p>
      {question.explain && (
        <p className="mt-1 leading-relaxed">
          <Rich text={question.explain} />
        </p>
      )}
      {verdict !== 'good' && (
        <div className="mt-3 rounded-xl bg-surface-2 p-3">
          <p className="label">🧠 Princip – {topic.title}</p>
          <p className="mt-1 text-sm leading-relaxed">
            <Rich text={principle} />
          </p>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {children}
        <button type="button" className="text-sm text-muted underline" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {open ? 'Schovat výklad' : '📘 Ukázat celý výklad'}
        </button>
      </div>
      {open && (
        <div className="mt-4 border-t border-line pt-4">
          <LessonBody topic={topic} />
        </div>
      )}
    </motion.div>
  );
}
