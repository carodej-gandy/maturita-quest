// Téma: výklad od nuly a pod ním (po naučení) všechny hry.
import { Layers, Link2, PencilLine, Play, Swords, Terminal, Timer, Zap } from 'lucide-react';
import { Lesson } from '../components/Lesson';
import { Button, Chip, Screen } from '../components/ui';
import { SUBJECTS } from '../data';
import { testOf } from '../data/tests';
import { useHotkeys } from '../lib/hooks';
import { useNav } from '../nav';
import { useContent } from '../store/content';
import { useGame } from '../store/game';
import { topicStatus } from './Library';

const LAB_NAMES = { ipv4: 'IPv4 lab', cisco: 'Cisco lab', sql: 'SQL lab', num: 'Soustavy lab' };

export function TopicDetail({ topicId }: { topicId: string }) {
  const go = useNav();
  const { byId } = useContent();
  const { progress, today } = useGame();
  const topic = byId[topicId];
  const school = testOf(topicId);
  const isTest = !!school;
  useHotkeys({ Backspace: () => go(school ? { name: 'test', testId: school.id } : { name: 'library', subject: topic?.subject }) });

  if (!topic) return <Screen title="Téma nenalezeno">{null}</Screen>;
  const status = topicStatus(topic, progress, today);
  const learned = !!progress.learned[topic.id];
  const lock = learned ? '' : '🔒 ';

  return (
    <Screen
      title={topic.title}
      hint={`${SUBJECTS[topic.subject].name} · ${topic.group}`}
      actions={
        <div className="flex gap-2">
          <Chip color={status.color}>{status.label}</Chip>
          {!isTest && (
            <Button variant="ghost" onClick={() => go({ name: 'editor', topicId })}>
              <PencilLine size={16} /> Upravit
            </Button>
          )}
        </div>
      }
    >
      <div className="mb-2 flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => go({ name: 'mission', topicId })}>
          <Play size={16} /> {learned ? 'Zopakovat lekci' : 'Naučit se (výklad + otázky)'}
        </Button>
        {learned && topic.questions.length > 0 && (
          <Button onClick={() => go({ name: 'mission', topicId, skipInfo: true })}>
            <Zap size={16} /> Jen otázky
          </Button>
        )}
        <Button onClick={() => go({ name: 'cards', topicId })}>
          <Layers size={16} /> Kartičky
        </Button>
        <Button onClick={() => go({ name: 'speed', topicId })} disabled={!topic.questions.length}>
          <Timer size={16} /> {lock}Bleskovka
        </Button>
        <Button onClick={() => go({ name: 'match', topicId })} disabled={topic.pairs.length < 3}>
          <Link2 size={16} /> {lock}Spojovačka
        </Button>
        <Button onClick={() => go({ name: 'boss', topicId })}>
          <Swords size={16} /> Potítko
        </Button>
        {topic.lab && (
          <Button onClick={() => go({ name: 'lab', kind: topic.lab })}>
            <Terminal size={16} /> {LAB_NAMES[topic.lab]}
          </Button>
        )}
      </div>
      {!learned && <p className="mb-4 text-sm text-muted">🔒 Hry na čas se odemknou, až téma projdeš celé (výklad dole a pak pár otázek).</p>}
      <div className="mt-4">
        <Lesson topic={topic} continueLabel="Rozumím, jdu na otázky" onContinue={() => go({ name: 'mission', topicId, skipInfo: true })} />
      </div>
    </Screen>
  );
}
