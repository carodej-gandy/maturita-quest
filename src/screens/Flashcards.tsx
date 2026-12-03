// Tinder třídička – volba balíčku a hra.
import { useState } from 'react';
import { CardDeck } from '../components/CardDeck';
import { Confetti } from '../components/Fx';
import { ScopePicker, topicsIn, type Scope } from '../components/ScopePicker';
import { Button, Kbd, Screen } from '../components/ui';
import { cardsFor, type Flashcard } from '../lib/content';
import { useHotkeys } from '../lib/hooks';
import { learnedTopics, pickByUrgency } from '../lib/srs';
import { plural } from '../lib/text';
import { useNav } from '../nav';
import { useContent } from '../store/content';
import { useGame } from '../store/game';

export function Flashcards({ topicId }: { topicId?: string }) {
  const go = useNav();
  const { topics, byId } = useContent();
  const { progress, snapshot, today } = useGame();
  // Mix jde jen z naučeného; balíček jednoho tématu z Učiva jde vždycky (je to učení).
  const learned = learnedTopics(topics, progress);
  const chosen = topicId ? byId[topicId] : undefined;
  const allowed = chosen && !learned.includes(chosen) ? [chosen, ...learned] : learned;
  const [scope, setScope] = useState<Scope>(topicId ? `topic:${topicId}` : 'all');
  const [deck, setDeck] = useState<{ cards: Flashcard[]; round: number } | null>(() => (topicId ? { cards: build(`topic:${topicId}`), round: 1 } : null));
  const [done, setDone] = useState<{ known: number; repeats: number } | null>(null);

  // Jedno téma = celý balíček, širší výběr = 20 nejpotřebnějších karet.
  function build(from: Scope): Flashcard[] {
    const all = topicsIn(from, allowed).flatMap(cardsFor);
    return pickByUrgency(all, (c) => c.id, snapshot(), today, from.startsWith('topic:') ? all.length : 20);
  }

  const start = () => {
    const cards = build(scope);
    if (!cards.length) return;
    setDone(null);
    setDeck((d) => ({ cards, round: (d?.round ?? 0) + 1 }));
  };

  useHotkeys({ Enter: done || !deck ? start : undefined });

  if (done) {
    return (
      <Screen title="Balíček hotový! 🎉">
        <Confetti />
        <div className="card mx-auto max-w-md p-8 text-center">
          <p className="text-lg">
            {plural(done.known, 'karta', 'karty', 'karet')} v hlavě, {plural(done.repeats, 'opakování', 'opakování', 'opakování')} navíc.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="primary" onClick={start}>
              Další balíček <Kbd>Enter</Kbd>
            </Button>
            <Button onClick={() => go({ name: 'home' })}>Domů</Button>
          </div>
        </div>
      </Screen>
    );
  }

  if (!deck) {
    return (
      <Screen title="Tinder třídička" hint="Mezerník otočí kartu, → umím z hlavy, ← ještě neumím.">
        <div className="card mx-auto max-w-md space-y-4 p-6">
          <ScopePicker value={scope} onChange={setScope} topics={allowed} />
          <Button variant="primary" className="w-full" onClick={start}>
            Rozdat karty <Kbd>Enter</Kbd>
          </Button>
        </div>
      </Screen>
    );
  }

  return <CardDeck key={deck.round} cards={deck.cards} onDone={setDone} />;
}
