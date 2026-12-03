// Lekce: 1) vysvětlení od nuly 2) pár otázek jen k tomuto tématu 3) „Naučené“ a odměna.
import { motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { Confetti } from '../components/Fx';
import { Lesson } from '../components/Lesson';
import { readingMinutes } from '../lib/lesson';
import { Quiz, type QuizSummary } from '../components/Quiz';
import { Button, Kbd } from '../components/ui';
import { SUBJECTS } from '../data';
import { testOf } from '../data/tests';
import { useHotkeys } from '../lib/hooks';
import { LESSON_QUESTIONS, learnedTopics, nextTopic, pickQuestions, quizItems, SPEEDRUN_UNLOCK } from '../lib/srs';
import { plural } from '../lib/text';
import { useNav } from '../nav';
import { useContent } from '../store/content';
import { useGame } from '../store/game';
import type { Topic } from '../types';

interface Result extends QuizSummary {
  xp: number;
  coins: number;
  streak: number;
  streakUp: boolean;
  learnedBefore: number;
  learnedNow: number;
  review: boolean;
}

function Reward({ topic, result, sprint }: { topic: Topic; result: Result; sprint: boolean }) {
  const go = useNav();
  const { topics } = useContent();
  const school = testOf(topic.id);
  const { snapshot, today } = useGame();
  const next = () => {
    if (sprint) return go({ name: 'sprint' });
    // Test z DAS jde po svých otázkách, nemíchá se s ostatním učivem.
    if (school) {
      const nextTest = school.topics.find((t) => !snapshot().learned[t.id]);
      return go(nextTest ? { name: 'mission', topicId: nextTest.id } : { name: 'test', testId: school.id });
    }
    const topicNext = nextTopic(topics, snapshot(), today, topic);
    go(topicNext ? { name: 'mission', topicId: topicNext.id } : { name: 'home' });
  };
  useHotkeys({ Enter: next });

  const unlocked = result.learnedBefore < SPEEDRUN_UNLOCK && result.learnedNow >= SPEEDRUN_UNLOCK;
  const missing = SPEEDRUN_UNLOCK - result.learnedNow;
  const tiles = [
    { label: 'XP', value: `+${result.xp}`, icon: '⚡' },
    { label: 'Brain Coiny', value: `+${result.coins}`, icon: '🪙' },
    { label: 'Napoprvé', value: `${result.firstTry}/${result.total}`, icon: '🎯' },
    { label: result.streakUp ? 'Série roste!' : 'Série', value: String(result.streak), icon: '🔥' },
  ];

  return (
    <div className="mx-auto max-w-2xl text-center">
      <Confetti />
      <motion.p className="text-7xl" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', bounce: 0.6 }}>
        {result.review ? '🔁' : '🎓'}
      </motion.p>
      <h1 className="mt-3 text-3xl font-black">{result.review ? 'Zopakováno!' : 'Téma je naučené!'}</h1>
      <p className="mt-1 text-muted">{topic.title}</p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((tile, i) => (
          <motion.div key={tile.label} className="card p-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12 }}>
            <p className="text-2xl">{tile.icon}</p>
            <p className="text-2xl font-black tabular-nums">{tile.value}</p>
            <p className="text-xs text-muted">{tile.label}</p>
          </motion.div>
        ))}
      </div>
      {school ? (
        <p className="mt-5 font-bold">
          Test {school.title}: naučeno {school.topics.filter((t) => snapshot().learned[t.id]).length}/{school.topics.length}.
        </p>
      ) : (
        <p className="mt-5 font-bold">
          Naučeno: {plural(result.learnedNow, 'téma', 'témata', 'témat')}.{' '}
          {unlocked ? (
            <span className="text-good">🔓 Bleskovka je odemčená!</span>
          ) : missing > 0 ? (
            <span className="text-muted">Bleskovka se otevře za {plural(missing, 'téma', 'témata', 'témat')}.</span>
          ) : null}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button variant="primary" onClick={next}>
          Další lekce <Kbd>Enter</Kbd>
        </Button>
        <Button onClick={() => go({ name: 'cards', topicId: topic.id })}>Kartičky k tomuhle</Button>
        <Button onClick={() => go({ name: 'match', topicId: topic.id })}>Spojovačka</Button>
        <Button variant="ghost" onClick={() => go({ name: 'home' })}>
          Pro dnešek stačí
        </Button>
      </div>
    </div>
  );
}

export function Mission({ topicId, skipInfo, sprint = false }: { topicId: string; skipInfo?: boolean; sprint?: boolean }) {
  const go = useNav();
  const { byId, topics } = useContent();
  const { progress, snapshot, today, finishMission } = useGame();
  const topic = byId[topicId];
  const [items] = useState(() => (topic ? pickQuestions(quizItems([topic]), snapshot(), today, LESSON_QUESTIONS) : []));
  const [stage, setStage] = useState<'lesson' | 'quiz' | 'reward'>(skipInfo && items.length ? 'quiz' : 'lesson');
  const [result, setResult] = useState<Result | null>(null);
  const start = useRef(snapshot());

  if (!topic) return <p className="text-muted">Téma nenalezeno.</p>;
  const learned = !!progress.learned[topic.id];

  const finish = (summary: QuizSummary) => {
    const before = start.current;
    const outcome = finishMission(topic.id, summary.firstTry, summary.total, sprint);
    const now = snapshot();
    setResult({
      ...summary,
      xp: now.xp - before.xp,
      coins: now.coins - before.coins,
      streak: now.streak,
      streakUp: outcome.streakUp,
      learnedBefore: learnedTopics(topics, before).length,
      learnedNow: learnedTopics(topics, now).length,
      review: !!before.learned[topic.id],
    });
    setStage('reward');
    document.querySelector('main')?.scrollTo(0, 0);
  };

  const toQuiz = () => {
    // Téma bez otázek (rozepsané v editoru) se jen přečte.
    if (!items.length) return finish({ total: 0, firstTry: 0 });
    setStage('quiz');
    document.querySelector('main')?.scrollTo(0, 0);
  };

  const steps = ['Vysvětlení od nuly', 'Ověření', 'Odměna'];
  const step = stage === 'lesson' ? 0 : stage === 'quiz' ? 1 : 2;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 text-center">
        <p className="text-xs font-bold tracking-widest" style={{ color: SUBJECTS[topic.subject].color }}>
          {sprint ? '⚡ PĚTIMINUTOVKA · ' : ''}
          {SUBJECTS[topic.subject].name.toUpperCase()}
        </p>
        {stage !== 'reward' && <h1 className="text-2xl font-black">{topic.title}</h1>}
        <ol className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
          {steps.map((label, i) => (
            <li key={label} className={`chip ${i === step ? 'border-primary bg-primary/20 font-bold' : i < step ? 'border-good text-good' : 'text-muted'}`}>
              {i < step ? '✓' : i + 1} {label}
            </li>
          ))}
        </ol>
        {stage === 'lesson' && (
          <p className="mt-2 text-sm text-muted">
            📖 asi {plural(readingMinutes(topic), 'minuta', 'minuty', 'minut')} čtení v klidu, pak {plural(items.length, 'otázka', 'otázky', 'otázek')} jen k tomuhle.
          </p>
        )}
        {stage === 'lesson' && learned && items.length > 0 && (
          <button type="button" className="mt-2 text-sm text-accent underline" onClick={toQuiz}>
            Tohle už umím → rovnou na otázky
          </button>
        )}
      </div>

      {stage === 'lesson' && <Lesson topic={topic} onContinue={toQuiz} continueLabel={items.length ? 'Rozumím, jdu na otázky' : 'Rozumím, hotovo'} />}
      {stage === 'quiz' && <Quiz items={items} onDone={finish} />}
      {stage === 'reward' && result && <Reward topic={topic} result={result} sprint={sprint} />}

      {stage === 'lesson' && (
        <p className="mt-2 text-center">
          <button type="button" className="text-sm text-muted underline" onClick={() => go(testOf(topic.id) ? { name: 'test', testId: testOf(topic.id)!.id } : { name: 'library', subject: topic.subject })}>
            Chci jiné téma
          </button>
        </p>
      )}
    </div>
  );
}
