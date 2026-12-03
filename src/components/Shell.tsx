// Rám aplikace: postranní menu, horní lišta s XP/sérií/mincemi a kombo.
import { motion } from 'framer-motion';
import { BookOpen, ClipboardCheck, Clapperboard, Settings2, Gamepad2, House, LogOut, PencilLine, ShoppingBag, Trophy, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { badges } from '../data/rewards';
import { testOf } from '../data/tests';
import { sound } from '../lib/sound';
import { levelFor, multiplierFor, titleFor, xpForLevel } from '../lib/xp';
import { FOCUS_VIEWS, useNav, type View } from '../nav';
import { useGame } from '../store/game';
import { Bar, Button, Kbd } from './ui';

const NAV = [
  { name: 'home', label: 'Dnešní mise', icon: House },
  { name: 'library', label: 'Učivo', icon: BookOpen },
  { name: 'test', label: 'Testy', icon: ClipboardCheck },
  { name: 'games', label: 'Minihry', icon: Gamepad2 },
  { name: 'project', label: 'Maturitní práce', icon: Clapperboard },
  { name: 'shop', label: 'Obchod', icon: ShoppingBag },
  { name: 'profile', label: 'Odznaky a staty', icon: Trophy },
  { name: 'editor', label: 'Editor učiva', icon: PencilLine },
  { name: 'setup', label: 'Moje maturita', icon: Settings2 },
] as const;

function Combo() {
  const { combo } = useGame();
  const multiplier = multiplierFor(combo);
  if (combo < 2) return <span className="text-sm text-muted">Kombo {combo}</span>;
  const overdrive = multiplier >= 5;
  return (
    <motion.span
      key={combo}
      className={`rounded-full border px-3 py-1 text-sm font-black ${overdrive ? 'glow-fire border-fire bg-fire/20 text-fire' : multiplier > 1 ? 'border-fire text-fire' : 'border-line text-muted'}`}
      initial={{ scale: 1.35 }}
      animate={{ scale: 1 }}
    >
      {multiplier > 1 && '🔥 '}Kombo {combo}
      {multiplier > 1 && ` · ${multiplier}×`}
      {overdrive && ' OVERDRIVE'}
    </motion.span>
  );
}

function Stats() {
  const { progress, update } = useGame();
  const level = levelFor(progress.xp);
  const from = xpForLevel(level);
  const to = xpForLevel(level + 1);
  const badge = badges.find((b) => b.id === progress.badge);
  return (
    <div className="flex items-center gap-4">
      <div className="w-52">
        <p className="flex justify-between gap-2 text-xs">
          <span className="truncate font-bold">
            {badge && `${badge.icon} `}Lvl {level} · {titleFor(level)}
          </span>
        </p>
        <Bar value={(progress.xp - from) / (to - from)} className="mt-1" />
        <p className="mt-0.5 text-[11px] text-muted tabular-nums">
          {progress.xp - from} / {to - from} XP
        </p>
      </div>
      <span className="stat" title="Denní série">
        🔥 {progress.streak}
      </span>
      <span className="stat" title="Zmrazení série">
        ❄️ {progress.freezes}
      </span>
      <span className="stat" title="Brain Coiny">
        🪙 {progress.coins}
      </span>
      <button
        type="button"
        className="btn btn-ghost p-2"
        title={progress.muted ? 'Zapnout zvuk (M)' : 'Ztlumit (M)'}
        aria-label={progress.muted ? 'Zapnout zvuk' : 'Ztlumit zvuk'}
        onClick={() => update((p) => ({ ...p, muted: !p.muted }))}
      >
        {progress.muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>
    </div>
  );
}

export function Shell({ view, children }: { view: View; children: ReactNode }) {
  const go = useNav();
  const { combo } = useGame();
  const focus = FOCUS_VIEWS.includes(view.name);
  const [escArmed, setEscArmed] = useState(false);

  // V soustředěném režimu odchází dvojité Esc, ať se mise neztratí omylem.
  useEffect(() => {
    if (!focus) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      if (escArmed) return go({ name: 'home' });
      setEscArmed(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focus, escArmed, go]);

  useEffect(() => {
    if (!escArmed) return;
    const timer = setTimeout(() => setEscArmed(false), 2500);
    return () => clearTimeout(timer);
  }, [escArmed]);

  useEffect(() => setEscArmed(false), [view]);

  return (
    <div className="flex h-screen overflow-hidden">
      {!focus && (
        <nav className="flex w-56 shrink-0 flex-col gap-1 border-r border-line bg-surface p-3">
          <p className="px-2 pt-1 pb-4 text-lg leading-tight font-black tracking-tight">
            MATURITA
            <br />
            <span className="text-primary">QUEST</span> <span className="text-accent">2027</span>
          </p>
          {NAV.map(({ name, label, icon: Icon }) => (
            <button
              key={name}
              type="button"
              className={`navitem ${view.name === name || (view.name === 'topic' && name === (testOf(view.topicId) ? 'test' : 'library')) ? 'navitem-active' : ''}`}
              onClick={() => {
                sound.click();
                go({ name } as View);
              }}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
          <p className="mt-auto px-2 text-xs text-muted">
            Zkratky: <Kbd>Enter</Kbd> dál, <Kbd>1</Kbd>–<Kbd>4</Kbd> odpověď, <Kbd>M</Kbd> zvuk
          </p>
        </nav>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-6 py-3">
          <div className="flex items-center gap-4">
            {focus && (
              <Button variant="ghost" onClick={() => go({ name: 'home' })}>
                <LogOut size={16} /> {escArmed ? 'Stiskni Esc znovu' : 'Odejít'} <Kbd>Esc</Kbd>
              </Button>
            )}
            <Combo />
          </div>
          <Stats />
        </header>
        <main className="relative min-h-0 flex-1 overflow-y-auto px-6 py-6">{children}</main>
      </div>
      {combo >= 10 && <div className="overdrive-frame" aria-hidden />}
    </div>
  );
}
