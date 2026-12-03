// „JEN 5 MINUT“: jedno malé nenaučené téma – nejdřív výklad od nuly, pak pár otázek jen k němu.
import { useState } from 'react';
import { sprintTopic } from '../lib/srs';
import { useContent } from '../store/content';
import { useGame } from '../store/game';
import { Mission } from './Mission';

export function Sprint() {
  const { topics } = useContent();
  const { snapshot, today } = useGame();
  // Téma se vybere jednou při spuštění.
  const [topic] = useState(() => sprintTopic(topics, snapshot(), today));

  if (!topic) return <p className="text-center text-muted">Zatím tu není žádné téma s otázkami. Přidej ho v editoru učiva.</p>;
  return <Mission topicId={topic.id} sprint />;
}
