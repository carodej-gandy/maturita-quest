// Spojovačka na čas – jen z naučených témat. Volba sady, kolo, rekordy.
import { useState } from 'react';
import { Confetti } from '../components/Fx';
import { MatchRound, pickPairs } from '../components/MatchRound';
import { Button, Kbd, Screen } from '../components/ui';
import { matchSets } from '../data/match';
import { useHotkeys } from '../lib/hooks';
import { sound } from '../lib/sound';
import { learnedTopics } from '../lib/srs';
import { plural } from '../lib/text';
import { useNav } from '../nav';
import { useContent } from '../store/content';
import { useGame } from '../store/game';

/** Za každou chybu se k času přičtou 2 sekundy. */
const PENALTY = 2;
/** Méně dvojic už není hra. */
const MIN_PAIRS = 3;

interface Playable {
  id: string;
  title: string;
  hint: string;
  pairs: [string, string][];
}

export function Match({ topicId }: { topicId?: string }) {
  const go = useNav();
  const { byId, topics } = useContent();
  const { progress, update, reward, snapshot } = useGame();
  const learned = learnedTopics(topics, progress);
  const known = new Set(learned.map((t) => t.id));

  const topic = topicId ? byId[topicId] : undefined;
  const own: Playable | null =
    topic && known.has(topic.id) && topic.pairs.length >= MIN_PAIRS ? { id: topic.id, title: topic.title, hint: 'Toto téma', pairs: topic.pairs } : null;
  const mix: Playable = {
    id: 'mix',
    title: 'Mix z toho, co umím',
    hint: plural(learned.length, 'naučené téma', 'naučená témata', 'naučených témat'),
    pairs: learned.flatMap((t) => t.pairs),
  };
  const sets = [mix, ...matchSets.map((s) => ({ ...s, pairs: s.pairs.filter((p) => known.has(p[2])).map(([a, b]): [string, string] => [a, b]) }))];
  const playable = sets.filter((s) => pickPairs(s.pairs).length >= MIN_PAIRS);
  const locked = matchSets.filter((s) => !playable.some((p) => p.id === s.id));

  const [set, setSet] = useState<Playable | null>(own);
  const [round, setRound] = useState(0);
  const [pairs, setPairs] = useState(() => (own ? pickPairs(own.pairs) : []));
  const [result, setResult] = useState<{ time: number; mistakes: number; record: boolean } | null>(null);

  const play = (next: Playable) => {
    setSet(next);
    setPairs(pickPairs(next.pairs));
    setResult(null);
    setRound((r) => r + 1);
  };

  const finish = ({ seconds, mistakes }: { seconds: number; mistakes: number }) => {
    if (!set) return;
    const time = seconds + mistakes * PENALTY;
    const best = snapshot().stats.matchBest[set.id];
    const record = best === undefined || time < best;
    if (record) {
      update((p) => ({ ...p, stats: { ...p.stats, matchBest: { ...p.stats.matchBest, [set.id]: time } } }));
      sound.victory();
    }
    reward(mistakes ? 15 : 30, mistakes ? 3 : 6);
    setResult({ time, mistakes, record });
  };

  useHotkeys({ Enter: result && set ? () => play(set) : undefined });

  if (!set) {
    return (
      <Screen title="Spojovačka na čas" hint="Jen z toho, co už máš naučené. Chyba nebo nápověda přidá 2 sekundy.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {playable.map((s) => (
            <button key={s.id} type="button" className="card topic p-5 text-left" onClick={() => play(s)}>
              <strong className="block">{s.title}</strong>
              <span className="text-sm text-muted">{s.hint}</span>
              <span className="mt-2 block text-xs font-bold text-accent">
                {progress.stats.matchBest[s.id] !== undefined ? `Rekord ${progress.stats.matchBest[s.id].toFixed(1)} s` : 'Bez rekordu'}
              </span>
            </button>
          ))}
          {locked.map((s) => {
            const next = s.pairs.map((p) => byId[p[2]]).find((t) => t && !known.has(t.id));
            return (
              <button key={s.id} type="button" className="card p-5 text-left opacity-60" onClick={() => next && go({ name: 'mission', topicId: next.id })} disabled={!next}>
                <strong className="block">🔒 {s.title}</strong>
                <span className="text-sm text-muted">{next ? `Nauč se: ${next.title}` : 'Zatím nic k odemčení'}</span>
              </button>
            );
          })}
        </div>
      </Screen>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-center text-xl font-black">{set.title}</h1>
      {result ? (
        <div className="card mx-auto max-w-md p-8 text-center">
          {result.record && <Confetti />}
          <p className="text-5xl font-black text-accent tabular-nums">{result.time.toFixed(1)} s</p>
          <p className="mt-2 text-muted">
            {result.record ? '🏆 Nový rekord!' : `Rekord: ${progress.stats.matchBest[set.id]?.toFixed(1)} s`}
            {result.mistakes > 0 && ` · včetně penalizace (${result.mistakes}×)`}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="primary" onClick={() => play(set)}>
              Další kolo <Kbd>Enter</Kbd>
            </Button>
            <Button onClick={() => setSet(null)}>Jiná sada</Button>
            <Button variant="ghost" onClick={() => go({ name: 'home' })}>
              Domů
            </Button>
          </div>
        </div>
      ) : (
        <MatchRound key={round} pairs={pairs} onDone={finish} />
      )}
    </div>
  );
}
