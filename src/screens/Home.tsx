// Hlavní obrazovka: jedna velká karta „Dnešní mise“, ať není co řešit.
import { motion } from 'framer-motion';
import { Play, Shuffle, Zap } from 'lucide-react';
import { useEffect } from 'react';
import { readingMinutes } from '../lib/lesson';
import { Bar, Button, Chip, Kbd, Rich } from '../components/ui';
import { SUBJECTS } from '../data';
import { FREEZE_PRICE, MAX_FREEZES } from '../data/rewards';
import { addDays, diffDays, formatLong, weekday } from '../lib/date';
import { useHotkeys } from '../lib/hooks';
import { dailyTopic, learnedTopics, LESSON_QUESTIONS, nextTopic, subjectForDay } from '../lib/srs';
import { plural } from '../lib/text';
import { useNav } from '../nav';
import { useContent } from '../store/content';
import { useGame } from '../store/game';
import type { SubjectId } from '../types';

const DAY_NAMES = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];

function StreakCard() {
  const { progress, today, buyFreeze } = useGame();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const doneToday = !!progress.days[today]?.sessions;
  return (
    <div className="card p-5">
      <div className="flex items-center gap-4">
        <motion.span className="text-5xl" animate={progress.streak ? { scale: [1, 1.12, 1] } : {}} transition={{ repeat: Infinity, duration: 1.8 }}>
          {progress.streak ? '🔥' : '🪵'}
        </motion.span>
        <div>
          <p className="text-3xl font-black tabular-nums">
            {progress.streak} <span className="text-base font-bold text-muted">{plural(progress.streak, 'den', 'dny', 'dní').split(' ')[1]} v řadě</span>
          </p>
          <p className="text-sm text-muted">
            {doneToday ? 'Dnešek je v kapse.' : progress.streak ? 'Dnes ještě chybí jedna mise.' : 'První mise zapálí oheň.'} Rekord {progress.bestStreak}.
          </p>
        </div>
      </div>
      <div className="mt-4 flex justify-between">
        {days.map((day) => {
          const done = !!progress.days[day]?.sessions;
          const frozen = progress.frozenDays.includes(day);
          return (
            <div key={day} className="text-center text-xs text-muted">
              <span className={`mb-1 grid size-9 place-items-center rounded-full border ${done ? 'border-fire bg-fire/20' : frozen ? 'border-accent bg-accent/15' : day === today ? 'border-dashed border-primary' : 'border-line'}`}>
                {done ? '🔥' : frozen ? '❄️' : ''}
              </span>
              {DAY_NAMES[weekday(day)]}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-sm">
          ❄️ Zmrazení: <strong>{progress.freezes}</strong>/{MAX_FREEZES}
        </span>
        <Button variant="ghost" onClick={buyFreeze} disabled={progress.coins < FREEZE_PRICE || progress.freezes >= MAX_FREEZES}>
          Koupit za {FREEZE_PRICE} 🪙
        </Button>
      </div>
    </div>
  );
}

export function Home() {
  const go = useNav();
  const { topics, byId } = useContent();
  const { progress, today, update, snapshot } = useGame();
  const daily = progress.daily;
  const topic = daily && daily.day === today ? byId[daily.topicId] : undefined;

  // Denní téma se vylosuje jednou a pak se celý den nemění.
  useEffect(() => {
    if (topic) return;
    const picked = dailyTopic(topics, snapshot(), today);
    if (picked) update((p) => ({ ...p, daily: { day: today, topicId: picked.id, done: false } }));
  }, [topic, topics, today, snapshot, update]);

  const done = !!daily?.done && daily.day === today;
  const start = () => {
    if (!topic) return;
    const target = done ? nextTopic(topics, progress, today, topic, progress.days[today]?.sessions || 1) : topic;
    if (target) go({ name: 'mission', topicId: target.id });
  };

  useHotkeys({ Enter: start, '5': () => go({ name: 'sprint' }) });

  const subject = topic ? SUBJECTS[topic.subject] : null;
  const review = topic ? !!progress.learned[topic.id] : false;
  const left = diffDays(today, progress.examDate);
  const learned = learnedTopics(topics, progress).length;

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted first-letter:uppercase">{formatLong(today)}</p>
        <span className="flex gap-2">
          <Chip>
            📚 Naučeno {learned}/{topics.length}
          </Chip>
          {left >= 0 && <Chip>🎓 Do didakťáků: {plural(left, 'den', 'dny', 'dní')}</Chip>}
        </span>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <motion.div className="card mission relative overflow-hidden p-7" style={{ ['--subject' as string]: subject?.color }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-black tracking-[0.35em]" style={{ color: subject?.color }}>
            {done ? 'MISE SPLNĚNA ✅' : 'DNEŠNÍ MISE'}
          </p>
          {topic && subject ? (
            <>
              <h1 className="mt-3 text-3xl leading-tight font-black">
                {done ? 'Dneska máš hotovo. Chceš jet dál?' : `${subject.phrase}: ${topic.title}`}
              </h1>
              <p className="mt-3 text-[15px] leading-snug text-muted">
                {done ? 'Série je zapsaná. Další mise vybere jiný předmět, nebo si zvol téma sám.' : <Rich text={topic.tldr} />}
              </p>
              {!done && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Chip color={subject.color}>{subject.short}</Chip>
                  <Chip>{review ? '🔁 Opakování' : '✨ Nová látka'}</Chip>
                  <Chip>
                    📖 {plural(readingMinutes(topic), 'minuta', 'minuty', 'minut')} čtení, pak {plural(Math.min(LESSON_QUESTIONS, topic.questions.length), 'otázka', 'otázky', 'otázek')}
                  </Chip>
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="primary" className="px-8 py-4 text-lg" onClick={start}>
                  <Play size={20} /> {done ? 'Další mise' : 'SPUSTIT MISI'} <Kbd>Enter</Kbd>
                </Button>
                <Button variant="ghost" onClick={() => go({ name: 'library' })}>
                  <Shuffle size={16} /> Vybrat téma ručně
                </Button>
              </div>
            </>
          ) : (
            <p className="mt-4 text-muted">Zatím tu není žádné téma. Přidej ho v editoru učiva.</p>
          )}
        </motion.div>

        <div className="grid gap-4">
          <motion.button
            type="button"
            className="card sprint flex items-center gap-4 p-5 text-left"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => go({ name: 'sprint' })}
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-fire/20 text-fire">
              <Zap size={30} />
            </span>
            <span>
              <strong className="block text-xl">JEN 5 MINUT</strong>
              <span className="text-sm text-muted">Jedna malá lekce od nuly a hned pár otázek jen k ní. Žádné vybírání.</span>
            </span>
            <Kbd>5</Kbd>
          </motion.button>
          <StreakCard />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <p className="label mb-3">Plán týdne</p>
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {Array.from({ length: 7 }, (_, i) => addDays(today, i - ((weekday(today) + 6) % 7))).map((day) => {
              const s = SUBJECTS[subjectForDay(day)];
              return (
                <div key={day} className={`rounded-lg border py-2 ${day === today ? 'border-primary bg-primary/15' : 'border-line'}`}>
                  <p className="text-muted">{DAY_NAMES[weekday(day)]}</p>
                  <p className="font-black" style={{ color: s.color }}>
                    {s.short}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card p-5">
          <p className="label mb-3">Naučená témata</p>
          {(Object.keys(SUBJECTS) as SubjectId[]).map((id) => {
            const all = topics.filter((t) => t.subject === id);
            const seen = learnedTopics(all, progress).length;
            return (
              <button key={id} type="button" className="mb-2 flex w-full items-center gap-3 text-sm" onClick={() => go({ name: 'library', subject: id })}>
                <span className="w-9 text-left font-black" style={{ color: SUBJECTS[id].color }}>
                  {SUBJECTS[id].short}
                </span>
                <Bar value={all.length ? seen / all.length : 0} color={SUBJECTS[id].color} className="flex-1" />
                <span className="w-12 text-right text-muted tabular-nums">
                  {seen}/{all.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
