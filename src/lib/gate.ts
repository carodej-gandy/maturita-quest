// „Nejdřív se uč, pak zkoušej“: kam vede klik na hru, když látka ještě není naučená.
import type { View } from '../nav';
import { SPEEDRUN_UNLOCK } from './srs';

export function gate(view: View, learned: ReadonlySet<string>): { view: View; message?: string } {
  if (view.name !== 'speed' && view.name !== 'match' && view.name !== 'cards' && view.name !== 'boss') return { view };
  const topicId = view.topicId;

  // Konkrétní téma v rychlých hrách: nejdřív jeho výklad.
  if (topicId && (view.name === 'speed' || view.name === 'match') && !learned.has(topicId))
    return { view: { name: 'mission', topicId }, message: 'Nejdřív si téma projdeme od nuly, pak teprve na čas.' };

  if (view.name === 'speed' && learned.size < SPEEDRUN_UNLOCK)
    return {
      view: { name: 'sprint' },
      message: `Bleskovka se otevře po ${SPEEDRUN_UNLOCK} naučených tématech (máš ${learned.size}). Jdeme se jedno naučit!`,
    };

  if (!topicId && !learned.size) return { view: { name: 'sprint' }, message: 'Zatím nemáš naučené žádné téma. Začneme výkladem.' };

  return { view };
}
