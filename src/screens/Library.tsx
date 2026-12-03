import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Chip, Screen } from '../components/ui';
import { SUBJECTS } from '../data';
import { useHotkeys } from '../lib/hooks';
import { learnedTopics, weakness } from '../lib/srs';
import { useNav } from '../nav';
import { useContent } from '../store/content';
import { useGame } from '../store/game';
import type { Progress, SubjectId, Topic } from '../types';

export function topicStatus(topic: Topic, progress: Progress, today: string): { label: string; color: string } {
  if (!progress.learned[topic.id]) return { label: 'Nenaučené', color: 'var(--muted)' };
  if (weakness(topic, progress) > 0) return { label: '✓ Naučené · opravit chyby', color: 'var(--fire)' };
  const stat = progress.topics[topic.id];
  if (stat && stat.due <= today) return { label: '✓ Naučené · zopakovat', color: 'var(--accent)' };
  return { label: '✓ Naučené', color: 'var(--good)' };
}

const strip = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function Library({ subject: initial }: { subject?: SubjectId }) {
  const go = useNav();
  const { topics } = useContent();
  const { progress, today } = useGame();
  const ids = Object.keys(SUBJECTS) as SubjectId[];
  const [subject, setSubject] = useState<SubjectId>(initial ?? 'cjl');
  const [query, setQuery] = useState('');

  useHotkeys(Object.fromEntries(ids.map((id, i) => [String(i + 1), () => setSubject(id)])));

  // Hledání jde napříč předměty a nehledí na diakritiku.
  const shown = query
    ? topics.filter((t) => strip(`${t.title} ${t.group} ${t.tldr}`).includes(strip(query)))
    : topics.filter((t) => t.subject === subject);
  const groups = [...new Set(shown.map((t) => t.group))];
  // Školní okruhy jsou malé skupinky – vedle sebe, ať se seznam neroluje donekonečna.
  const compact = groups.length > 8;

  return (
    <Screen title="Učivo" hint="Vyber téma a projdi si ho od nuly. Po otázkách se označí jako naučené. Klávesy 1–4 přepínají předměty.">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {ids.map((id) => {
          const all = topics.filter((t) => t.subject === id);
          return (
            <button key={id} type="button" className={`tab ${!query && subject === id ? 'tab-active' : ''}`} onClick={() => { setSubject(id); setQuery(''); }}>
              {SUBJECTS[id].name}{' '}
              <span className="opacity-70 tabular-nums">
                {learnedTopics(all, progress).length}/{all.length}
              </span>
            </button>
          );
        })}
        <label className="relative ml-auto">
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input className="input w-56 pl-9" placeholder="Hledat téma…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Hledat téma" />
        </label>
      </div>
      {!shown.length && <p className="text-muted">Nic nenalezeno.</p>}
      <div className={compact ? 'grid items-start gap-x-3 sm:grid-cols-2 lg:grid-cols-3' : ''}>
        {groups.map((group) => (
          <div key={group} className="mb-6">
            <h2 className="label mb-2">
              {group} <span className="text-muted">({shown.filter((t) => t.group === group).length})</span>
            </h2>
            <div className={compact ? 'grid gap-3' : 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3'}>
              {shown
                .filter((t) => t.group === group)
                .map((t) => {
                  const status = topicStatus(t, progress, today);
                  return (
                    <motion.button key={t.id} type="button" className="card topic p-4 text-left" whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }} onClick={() => go({ name: 'topic', topicId: t.id })}>
                      <span className="mb-2 block leading-snug font-bold">{t.title}</span>
                      <span className="flex flex-wrap gap-1.5">
                        <Chip color={status.color}>{status.label}</Chip>
                        {query && <Chip color={SUBJECTS[t.subject].color}>{SUBJECTS[t.subject].short}</Chip>}
                      </span>
                    </motion.button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </Screen>
  );
}
