// Postup hráče: XP, mince, série, kombo, achievementy. Vše se hned ukládá.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { achievements, FREEZE_PRICE, MAX_FREEZES } from '../data/rewards';
import { dayKey } from '../lib/date';
import { hydrate, logDay, defaultProgress } from '../lib/progress';
import { setMuted, sound } from '../lib/sound';
import { reconcileStreak, registerActivity, reviewItem, reviewTopic } from '../lib/srs';
import { loadData, saveData } from '../lib/storage';
import { levelFor, multiplierFor } from '../lib/xp';
import type { Progress } from '../types';

export interface Popup {
  id: number;
  text: string;
}

export interface Toast {
  id: number;
  icon: string;
  title: string;
  text: string;
}

interface GameApi {
  progress: Progress;
  /** Nejčerstvější stav i uprostřed obsluhy události. */
  snapshot(): Progress;
  today: string;
  combo: number;
  popups: Popup[];
  toasts: Toast[];
  levelUp: number | null;
  closeLevelUp(): void;
  /** Dokud běží časovka, okno s level-upem počká; vrací funkci, která zámek uvolní. */
  holdCelebration(): () => void;
  popup(text: string): void;
  toast(icon: string, title: string, text: string): void;
  /** Odpověď v kvízu: počítá kombo, XP, mince i opakování. */
  answer(itemId: string | null, ok: boolean, base?: number): void;
  /** Sebehodnocení kartičky – kombo neovlivňuje. */
  rateCard(cardId: string, knew: boolean): void;
  /** „Nevím“ není chyba v tipování: položka se vrátí brzy a kombo začne znovu. */
  dontKnow(itemId: string | null): void;
  reward(xp: number, coins?: number): void;
  /** Dokončená lekce (výklad + otázky): téma se označí jako naučené. */
  finishMission(topicId: string, correct: number, total: number, sprint?: boolean): { xp: number; coins: number; streakUp: boolean };
  /** Souboj u potítka: odměna + započítání dne do série. */
  finishActivity(xp: number, coins: number, patch?: (p: Progress) => Progress): void;
  buy(itemId: string, price: number): boolean;
  buyFreeze(): boolean;
  update(mutate: (p: Progress) => Progress): void;
  reset(): void;
}

const GameContext = createContext<GameApi | null>(null);

export function useGame(): GameApi {
  const value = useContext(GameContext);
  if (!value) throw new Error('GameProvider chybí');
  return value;
}

export function useHoldCelebration(active: boolean): void {
  const { holdCelebration } = useGame();
  useEffect(() => (active ? holdCelebration() : undefined), [active, holdCelebration]);
}

let nextId = 1;

export function GameProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress | null>(null);
  const ref = useRef<Progress>(defaultProgress());
  const [combo, setCombo] = useState(0);
  const comboRef = useRef(0);
  const [popups, setPopups] = useState<Popup[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [held, setHeld] = useState(0);
  const [today, setToday] = useState(() => dayKey());

  const holdCelebration = useCallback(() => {
    setHeld((n) => n + 1);
    return () => setHeld((n) => n - 1);
  }, []);

  const popup = useCallback((text: string) => {
    const id = nextId++;
    setPopups((list) => [...list.slice(-3), { id, text }]);
    setTimeout(() => setPopups((list) => list.filter((p) => p.id !== id)), 1100);
  }, []);

  const toast = useCallback((icon: string, title: string, text: string) => {
    const id = nextId++;
    setToasts((list) => [...list.slice(-3), { id, icon, title, text }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4500);
  }, []);

  const apply = useCallback((next: Progress) => {
    ref.current = next;
    setProgress(next);
    saveData('progress', next);
  }, []);

  const commit = useCallback(
    (mutate: (p: Progress) => Progress) => {
      const prev = ref.current;
      let next = mutate(prev);
      if (next === prev) return;
      const before = levelFor(prev.xp);
      const after = levelFor(next.xp);
      if (after > before) next = { ...next, coins: next.coins + 25 * (after - before) };
      const unlocked = achievements.filter((a) => !next.achievements[a.id] && a.check(next));
      if (unlocked.length) {
        next = {
          ...next,
          coins: next.coins + unlocked.reduce((sum, a) => sum + a.coins, 0),
          achievements: { ...next.achievements, ...Object.fromEntries(unlocked.map((a) => [a.id, dayKey()])) },
        };
      }
      apply({ ...next, updatedAt: Date.now() });
      if (after > before) {
        setLevelUp(after);
        sound.levelUp();
      }
      for (const a of unlocked) toast(a.icon, a.title, `${a.desc} · +${a.coins} 🪙`);
    },
    [apply, toast],
  );

  useEffect(() => {
    let alive = true;
    void loadData<Progress>('progress').then((saved) => {
      if (!alive) return;
      const loaded = hydrate(saved);
      const now = reconcileStreak(loaded, dayKey());
      if (now !== loaded) apply({ ...now, updatedAt: Date.now() });
      else {
        ref.current = now;
        setProgress(now);
      }
    });
    return () => {
      alive = false;
    };
  }, [apply]);

  // Když appka běží přes půlnoc, přehodí den (a případně spotřebuje zmrazení).
  useEffect(() => {
    if (!progress) return;
    const timer = setInterval(() => {
      const now = dayKey();
      if (now === today) return;
      setToday(now);
      commit((p) => reconcileStreak(p, now));
    }, 30_000);
    return () => clearInterval(timer);
  }, [progress, today, commit]);

  useEffect(() => {
    if (!progress) return;
    document.documentElement.dataset.theme = progress.theme;
    setMuted(progress.muted);
  }, [progress]);

  const actions = useMemo(() => {
    const answer: GameApi['answer'] = (itemId, ok, base = 10) => {
      const count = ok ? comboRef.current + 1 : 0;
      comboRef.current = count;
      setCombo(count);
      const multiplier = multiplierFor(count);
      const xp = ok ? Math.round(base * multiplier) : 0;
      if (ok) {
        sound.correct(count);
        if (xp) popup(`+${xp} XP${multiplier > 1 ? `  ×${multiplier}` : ''}`);
      } else sound.wrong();
      const day = dayKey();
      commit((p) => ({
        ...p,
        xp: p.xp + xp,
        coins: p.coins + (ok ? 1 : 0),
        items: itemId ? { ...p.items, [itemId]: reviewItem(p.items[itemId], ok, day) } : p.items,
        days: logDay(p, day, { xp, correct: ok ? 1 : 0, wrong: ok ? 0 : 1 }),
        stats: {
          ...p.stats,
          correct: p.stats.correct + (ok ? 1 : 0),
          wrong: p.stats.wrong + (ok ? 0 : 1),
          maxCombo: Math.max(p.stats.maxCombo, count),
        },
      }));
    };

    const rateCard: GameApi['rateCard'] = (cardId, knew) => {
      const day = dayKey();
      const xp = knew ? 5 : 0;
      if (knew) {
        sound.correct(1);
        popup(`+${xp} XP`);
      } else sound.flip();
      commit((p) => ({
        ...p,
        xp: p.xp + xp,
        items: { ...p.items, [cardId]: reviewItem(p.items[cardId], knew, day) },
        days: logDay(p, day, { xp }),
      }));
    };

    const dontKnow: GameApi['dontKnow'] = (itemId) => {
      comboRef.current = 0;
      setCombo(0);
      sound.flip();
      if (itemId) commit((p) => ({ ...p, items: { ...p.items, [itemId]: reviewItem(p.items[itemId], false, dayKey()) } }));
    };

    const reward: GameApi['reward'] = (xp, coins = 0) => {
      if (xp) popup(`+${xp} XP`);
      commit((p) => ({ ...p, xp: p.xp + xp, coins: p.coins + coins, days: logDay(p, dayKey(), { xp }) }));
    };

    const finishMission: GameApi['finishMission'] = (topicId, correct, total, sprint = false) => {
      const day = dayKey();
      const hour = new Date().getHours();
      const prev = ref.current;
      const firstToday = !prev.days[day]?.sessions;
      const xp = 50 + (firstToday ? 10 * Math.min(registerActivity(prev, day).streak, 7) : 0);
      const coins = 20;
      commit((p) => {
        const r = registerActivity(p, day);
        return {
          ...r,
          xp: r.xp + xp,
          coins: r.coins + coins,
          topics: { ...r.topics, [topicId]: reviewTopic(r.topics[topicId], total ? correct / total : 1, day) },
          learned: { ...r.learned, [topicId]: r.learned[topicId] ?? day },
          daily: r.daily?.day === day && r.daily.topicId === topicId ? { ...r.daily, done: true } : r.daily,
          days: logDay(r, day, { xp, sessions: 1 }),
          stats: {
            ...r.stats,
            missions: r.stats.missions + 1,
            sprints: r.stats.sprints + (sprint ? 1 : 0),
            nightOwl: r.stats.nightOwl + (hour >= 22 || hour < 4 ? 1 : 0),
            earlyBird: r.stats.earlyBird + (hour >= 4 && hour < 8 ? 1 : 0),
          },
        };
      });
      sound.coin();
      return { xp, coins, streakUp: ref.current.streak > prev.streak };
    };

    const finishActivity: GameApi['finishActivity'] = (xp, coins, patch = (p) => p) => {
      const day = dayKey();
      commit((p) => {
        const r = registerActivity(p, day);
        return patch({ ...r, xp: r.xp + xp, coins: r.coins + coins, days: logDay(r, day, { xp, sessions: 1 }) });
      });
      sound.coin();
    };

    const buy: GameApi['buy'] = (itemId, price) => {
      const p = ref.current;
      if (p.coins < price || p.owned.includes(itemId)) return false;
      commit((now) => ({
        ...now,
        coins: now.coins - price,
        owned: [...now.owned, itemId],
        stats: { ...now.stats, purchases: now.stats.purchases + 1 },
      }));
      sound.coin();
      return true;
    };

    const buyFreeze: GameApi['buyFreeze'] = () => {
      const p = ref.current;
      if (p.coins < FREEZE_PRICE || p.freezes >= MAX_FREEZES) return false;
      commit((now) => ({
        ...now,
        coins: now.coins - FREEZE_PRICE,
        freezes: now.freezes + 1,
        stats: { ...now.stats, purchases: now.stats.purchases + 1 },
      }));
      sound.coin();
      return true;
    };

    const reset: GameApi['reset'] = () => {
      comboRef.current = 0;
      setCombo(0);
      apply({ ...defaultProgress(), updatedAt: Date.now() });
    };

    return { answer, rateCard, dontKnow, reward, finishMission, finishActivity, buy, buyFreeze, reset };
  }, [commit, popup, apply]);

  const value = useMemo<GameApi | null>(
    () =>
      progress && {
        ...actions,
        progress,
        snapshot: () => ref.current,
        today,
        combo,
        popups,
        toasts,
        levelUp: held ? null : levelUp,
        closeLevelUp: () => setLevelUp(null),
        holdCelebration,
        popup,
        toast,
        update: commit,
      },
    [actions, progress, today, combo, popups, toasts, levelUp, held, holdCelebration, popup, toast, commit],
  );

  if (!value) return <div className="grid h-screen place-items-center text-muted">Načítám postup…</div>;
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
