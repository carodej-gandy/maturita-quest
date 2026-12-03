// Tinder třídička: mezerník otočí, → umím, ← ještě neumím (vrátí se brzy). Jde i táhnout myší.
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { useState } from 'react';
import type { Flashcard } from '../lib/content';
import { useHotkeys } from '../lib/hooks';
import { sound } from '../lib/sound';
import { useGame } from '../store/game';
import { Bar, Button, Kbd, Rich } from './ui';

function SwipeCard({ card, flipped, onFlip, onRate }: { card: Flashcard; flipped: boolean; onFlip: () => void; onRate: (knew: boolean) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-260, 260], [-12, 12]);
  const yes = useTransform(x, [20, 120], [0, 1]);
  const no = useTransform(x, [-120, -20], [1, 0]);
  return (
    <motion.div
      className="absolute inset-0 cursor-grab select-none active:cursor-grabbing"
      style={{ x, rotate, perspective: 1400 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={(_, info) => {
        if (info.offset.x > 120) onRate(true);
        else if (info.offset.x < -120) onRate(false);
      }}
      onTap={onFlip}
      initial={{ scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <motion.div className="relative size-full" style={{ transformStyle: 'preserve-3d' }} animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.3 }}>
        <div className="card flashface">
          <p className="label">{card.topic.title}</p>
          <p className="my-auto text-2xl leading-snug font-bold whitespace-pre-line">
            <Rich text={card.front} />
          </p>
          <p className="text-sm text-muted">
            <Kbd>Mezerník</Kbd> otočit
          </p>
        </div>
        <div className="card flashface glow" style={{ transform: 'rotateY(180deg)' }}>
          <p className="label">Odpověď</p>
          <div className="my-auto overflow-y-auto">
            <p className="text-xl leading-snug font-bold whitespace-pre-line text-good">
              <Rich text={card.back} />
            </p>
            {card.detail && (
              <p className="mt-3 text-sm text-muted">
                <Rich text={card.detail} />
              </p>
            )}
          </div>
        </div>
      </motion.div>
      <motion.span className="stamp right-4 border-good text-good" style={{ opacity: yes }}>
        UMÍM
      </motion.span>
      <motion.span className="stamp left-4 border-bad text-bad" style={{ opacity: no }}>
        ZNOVU
      </motion.span>
    </motion.div>
  );
}

export function CardDeck({ cards, onDone }: { cards: Flashcard[]; onDone: (stats: { known: number; repeats: number }) => void }) {
  const { rateCard } = useGame();
  const [queue, setQueue] = useState(cards);
  const [flipped, setFlipped] = useState(false);
  const [repeats, setRepeats] = useState(0);
  const [turn, setTurn] = useState(0);
  const card = queue[0];

  const flip = () => {
    sound.flip();
    setFlipped((value) => !value);
  };

  const rate = (knew: boolean) => {
    if (!card) return;
    rateCard(card.id, knew);
    const rest = queue.slice(1);
    // Neznámá karta se vrátí za tři další.
    if (!knew) rest.splice(Math.min(3, rest.length), 0, card);
    setRepeats(repeats + (knew ? 0 : 1));
    setFlipped(false);
    setTurn(turn + 1);
    setQueue(rest);
    if (!rest.length) onDone({ known: cards.length, repeats });
  };

  useHotkeys({ Space: flip, ArrowRight: () => rate(true), ArrowLeft: () => rate(false) });

  if (!card) return null;
  const known = cards.length - queue.length;

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-4 flex items-center gap-3">
        <Bar value={known / cards.length} color="var(--good)" className="flex-1" />
        <span className="text-sm text-muted tabular-nums">
          {known}/{cards.length}
        </span>
      </div>
      <div className="relative h-80">
        <AnimatePresence>
          <SwipeCard key={`${card.id}-${turn}`} card={card} flipped={flipped} onFlip={flip} onRate={rate} />
        </AnimatePresence>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Button variant="bad" onClick={() => rate(false)}>
          <Kbd>←</Kbd> Ještě neumím
        </Button>
        <Button onClick={flip}>Otočit</Button>
        <Button variant="good" onClick={() => rate(true)}>
          Umím z hlavy <Kbd>→</Kbd>
        </Button>
      </div>
    </div>
  );
}
