// Sekce Testy: seznam školních testů; u každého lekce, kvízy, kartičky a zkušební test ze všech otázek.
import { motion } from 'framer-motion';
import { CalendarDays, Layers, Play, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { Confetti } from '../components/Fx';
import { Quiz, type QuizSummary } from '../components/Quiz';
import { Bar, Button, Chip, Kbd, Screen } from '../components/ui';
import { SCHOOL_TESTS, type SchoolTest } from '../data/tests';
import { diffDays } from '../lib/date';
import { useHotkeys } from '../lib/hooks';
import { pickQuestions, quizItems } from '../lib/srs';
import { useNav } from '../nav';
import { useGame } from '../store/game';
import { topicStatus } from './Library';

/** Kolik otázek má zkušební test. */
const TEST_SIZE = 20;

function when(test: SchoolTest, today: string): string {
  if (!test.date) return 'bez termínu';
  const d = diffDays(today, test.date);
  if (d < 0) return 'už proběhl';
  if (d === 0) return 'DNES';
  if (d === 1) return 'zítra';
  return `za ${d} dní`;
}

export function Tests() {
  const go = useNav();
  const { progress, today } = useGame();
  return (
    <Screen title="Testy" hint="Na co se zrovna učím do školy. U každého testu výklad, kvíz, kartičky a zkušební test.">
      <div className="grid gap-3 sm:grid-cols-2">
        {SCHOOL_TESTS.map((test) => {
          const learned = test.topics.filter((t) => progress.learned[t.id]).length;
          const soon = !!test.date && diffDays(today, test.date) >= 0 && diffDays(today, test.date) <= 2;
          return (
            <button key={test.id} type="button" className={`card p-5 text-left hover:border-primary ${soon ? 'border-fire!' : ''}`} onClick={() => go({ name: 'test', testId: test.id })}>
              <span className="flex items-center justify-between gap-2">
                <span className="text-lg font-black">{test.title}</span>
                <Chip color={soon ? 'var(--fire)' : 'var(--muted)'}>
                  <CalendarDays size={13} /> {when(test, today)}
                </Chip>
              </span>
              <span className="mt-1 block text-sm text-muted">{test.note}</span>
              <span className="mt-3 block text-sm font-bold tabular-nums">
                Naučeno {learned}/{test.topics.length}
              </span>
              <Bar value={learned / test.topics.length} color="var(--good)" className="mt-1" />
            </button>
          );
        })}
      </div>
    </Screen>
  );
}

export function TestDetail({ testId }: { testId: string }) {
  const go = useNav();
  const { progress, today } = useGame();
  const test = SCHOOL_TESTS.find((t) => t.id === testId) ?? SCHOOL_TESTS[0];
  const testTopics = test.topics;
  const learned = testTopics.filter((t) => progress.learned[t.id]).length;
  const next = testTopics.find((t) => !progress.learned[t.id]);

  useHotkeys({ Enter: () => go(next ? { name: 'mission', topicId: next.id } : { name: 'testquiz', testId: test.id }) });

  return (
    <Screen
      title={`Test: ${test.title}`}
      hint={`${test.note} · ${when(test, today)}. Ke každé části výklad, kvíz a kartičky, na konec zkušební test.`}
      actions={
        <Button variant="ghost" onClick={() => go({ name: 'test' })}>
          Všechny testy
        </Button>
      }
    >
      <div className="card mb-5 flex flex-wrap items-center gap-4 p-5">
        <div className="min-w-56 flex-1">
          <p className="mb-1 flex justify-between text-sm font-bold">
            <span>Naučeno</span>
            <span className="tabular-nums">
              {learned}/{testTopics.length}
            </span>
          </p>
          <Bar value={learned / testTopics.length} color="var(--good)" className="h-3" />
        </div>
        {next && (
          <Button variant="primary" onClick={() => go({ name: 'mission', topicId: next.id })}>
            <Play size={16} /> Další: {next.title} <Kbd>Enter</Kbd>
          </Button>
        )}
        <Button variant={next ? 'ghost' : 'primary'} onClick={() => go({ name: 'testquiz', testId: test.id })}>
          <Shuffle size={16} /> Zkušební test ({Math.min(TEST_SIZE, quizItems(testTopics).length)} otázek)
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {testTopics.map((t) => {
          const status = topicStatus(t, progress, today);
          return (
            <div key={t.id} className="card flex flex-col p-4">
              <button type="button" className="mb-2 text-left leading-snug font-bold hover:text-primary" onClick={() => go({ name: 'topic', topicId: t.id })}>
                {t.title}
              </button>
              <p className="mb-3 line-clamp-2 text-sm text-muted">{t.tldr}</p>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <Chip color={status.color}>{status.label}</Chip>
                <span className="ml-auto flex gap-1.5">
                  <Button variant="ghost" title="Výklad a kvíz" onClick={() => go({ name: 'mission', topicId: t.id })}>
                    <Play size={15} /> Kvíz
                  </Button>
                  <Button variant="ghost" title="Kartičky" onClick={() => go({ name: 'cards', topicId: t.id })}>
                    <Layers size={15} /> Kartičky
                  </Button>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Screen>
  );
}

/** Zkušební test: náhodné otázky ze všech 20 témat, přednost mají ty, které ještě nesedí. */
export function TestQuiz({ testId }: { testId: string }) {
  const go = useNav();
  const test = SCHOOL_TESTS.find((t) => t.id === testId) ?? SCHOOL_TESTS[0];
  const testTopics = test.topics;
  const { snapshot, today, finishActivity } = useGame();
  const [round, setRound] = useState(1);
  const [items, setItems] = useState(() => pickQuestions(quizItems(testTopics), snapshot(), today, TEST_SIZE));
  const [result, setResult] = useState<QuizSummary | null>(null);

  const again = () => {
    setItems(pickQuestions(quizItems(testTopics), snapshot(), today, TEST_SIZE));
    setResult(null);
    setRound((r) => r + 1);
  };

  const done = (summary: QuizSummary) => {
    finishActivity(0, 0);
    setResult(summary);
  };

  useHotkeys({ Enter: result ? again : undefined });

  if (result) {
    const share = result.total ? result.firstTry / result.total : 0;
    const grade = share >= 0.88 ? 1 : share >= 0.75 ? 2 : share >= 0.5 ? 3 : share >= 0.3 ? 4 : 5;
    return (
      <div className="mx-auto max-w-md text-center">
        {grade <= 3 && <Confetti />}
        <motion.p className="text-7xl" initial={{ scale: 0 }} animate={{ scale: 1 }}>
          {grade <= 3 ? '🎉' : '💪'}
        </motion.p>
        <h1 className="mt-3 text-3xl font-black">
          Napoprvé {result.firstTry}/{result.total}
        </h1>
        <p className="mt-1 text-lg">
          Odhad známky: <strong>{grade}</strong>
        </p>
        <p className="mt-1 text-sm text-muted">{grade <= 3 ? 'Trojka v kapse. Zkus to ještě jednou s jinými otázkami.' : 'Projdi si témata, kde to drhlo, a zkus to znovu.'}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="primary" onClick={again}>
            Nový test <Kbd>Enter</Kbd>
          </Button>
          <Button onClick={() => go({ name: 'test', testId: test.id })}>Zpět na témata</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-4 text-center text-xs font-bold tracking-widest text-good">ZKUŠEBNÍ TEST · {test.title.toUpperCase()}</p>
      <Quiz key={round} items={items} onDone={done} />
    </div>
  );
}
