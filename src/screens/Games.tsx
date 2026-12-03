// Rozcestník miniher.
import { motion } from 'framer-motion';
import { Layers, Link2, Swords, Terminal, Timer } from 'lucide-react';
import { Kbd, Screen } from '../components/ui';
import { useHotkeys } from '../lib/hooks';
import { learnedTopics, SPEEDRUN_UNLOCK } from '../lib/srs';
import { useNav, type View } from '../nav';
import { useContent } from '../store/content';
import { useGame } from '../store/game';

export function Games() {
  const go = useNav();
  const { topics } = useContent();
  const { progress } = useGame();
  const bestMatch = Math.min(...Object.values(progress.stats.matchBest), Infinity);
  const learned = learnedTopics(topics, progress).length;
  const speedLocked = learned < SPEEDRUN_UNLOCK;

  const games: { title: string; text: string; record: string; icon: typeof Layers; view: View; locked?: boolean }[] = [
    { title: 'Tinder třídička', text: 'Kartičky s rozloženým opakováním. Umím → pryč, neumím → vrátí se.', record: `${Object.keys(progress.items).length} položek v paměti`, icon: Layers, view: { name: 'cards' }, locked: !learned },
    { title: '60s speedrun aréna', text: 'Minuta bleskových otázek jen z naučeného. Za sérii správných čas navíc.', record: speedLocked ? `Po ${SPEEDRUN_UNLOCK} naučených tématech (máš ${learned})` : `Rekord: ${progress.stats.speedBest} správně`, icon: Timer, view: { name: 'speed' }, locked: speedLocked },
    { title: 'Spojovačka na čas', text: 'Dvojice jen z naučených témat.', record: Number.isFinite(bestMatch) ? `Nejlepší čas: ${bestMatch.toFixed(1)} s` : 'Zatím bez rekordu', icon: Link2, view: { name: 'match' }, locked: !learned },
    { title: 'IT & sítě lab', text: 'IPv4 příklady, Cisco CLI, PostgreSQL a číselné soustavy.', record: `Vyřešeno úloh: ${progress.stats.labSolved}`, icon: Terminal, view: { name: 'lab' } },
    { title: 'Potítko (boss fight)', text: 'Vylosuj naučenou otázku, 15 minut příprava, pak poraž bosse.', record: `Poražených bossů: ${progress.stats.bossWins}`, icon: Swords, view: { name: 'boss' }, locked: !learned },
  ];

  useHotkeys(Object.fromEntries(games.map((g, i) => [String(i + 1), () => go(g.view)])));

  return (
    <Screen title="Minihry" hint="Klávesy 1–5 spustí hru. Hry berou jen to, co už máš naučené – zamčená tě pošle na lekci.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {games.map(({ title, text, record, icon: Icon, view, locked }, i) => (
          <motion.button key={title} type="button" className={`card topic flex flex-col gap-3 p-6 text-left ${locked ? 'opacity-70' : ''}`} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} onClick={() => go(view)}>
            <span className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary/20 text-primary">
                <Icon size={26} />
              </span>
              <Kbd>{i + 1}</Kbd>
            </span>
            <strong className="text-lg">
              {locked && '🔒 '}
              {title}
            </strong>
            <span className="text-sm text-muted">{text}</span>
            <span className="mt-auto text-xs font-bold text-accent">{record}</span>
          </motion.button>
        ))}
      </div>
    </Screen>
  );
}
