// Učivo = vestavěná data + úpravy z editoru (content.json).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { bookIds, builtinTopics } from '../data';
import { SCHOOL_TESTS } from '../data/tests';
import { exportJson, mergeTopics, parseImport, parseTopic, sameTopic } from '../lib/content';
import { exportText, loadData, saveData } from '../lib/storage';
import type { Topic } from '../types';
import { useGame } from './game';

interface ContentFile {
  updatedAt: number;
  topics: Topic[];
}

interface ContentApi {
  /** Učivo do misí a her: bez nevybraných knih a bez sekce Test z DAS. */
  topics: Topic[];
  /** Témata ze sekce Testy (vlastní obrazovka, nemíchají se do misí). */
  testTopics: Topic[];
  byId: Record<string, Topic>;
  /** Id témat, která mají vlastní úpravy (nebo jsou nová). */
  edited: Set<string>;
  isBuiltin(id: string): boolean;
  saveTopic(topic: Topic): void;
  /** Vestavěné téma vrátí do původní podoby, vlastní smaže. */
  resetTopic(id: string): void;
  importJson(json: string): { changed: number; errors: string[] };
  exportAll(): Promise<boolean>;
}

const builtinById = new Map(builtinTopics.map((t) => [t.id, t]));
const allBooks = new Set(bookIds);
const allTests = SCHOOL_TESTS.flatMap((t) => t.topics);
const ContentContext = createContext<ContentApi | null>(null);

export function useContent(): ContentApi {
  const value = useContext(ContentContext);
  if (!value) throw new Error('ContentProvider chybí');
  return value;
}

function readTopics(list: unknown[]): Topic[] {
  return list.flatMap((raw) => {
    try {
      return [parseTopic(raw)];
    } catch (error) {
      console.error('Přeskakuji poškozené téma z content.json', error);
      return [];
    }
  });
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Topic[] | null>(null);
  const chosen = useGame().progress.setup?.books;
  const booksKey = chosen?.join(',');
  const ref = useRef<Topic[]>([]);

  useEffect(() => {
    let alive = true;
    void loadData<ContentFile>('content').then((file) => {
      if (!alive) return;
      ref.current = readTopics(file?.topics ?? []);
      setOverrides(ref.current);
    });
    return () => {
      alive = false;
    };
  }, []);

  const store = useCallback((next: Topic[]) => {
    ref.current = next;
    setOverrides(next);
    saveData('content', { updatedAt: Date.now(), topics: next });
  }, []);

  /** Uloží jen to, co se od vestavěného učiva liší. */
  const upsert = useCallback(
    (incoming: Topic[]) => {
      const map = new Map(ref.current.map((t) => [t.id, t]));
      let changed = 0;
      for (const topic of incoming) {
        const original = builtinById.get(topic.id);
        const current = map.get(topic.id) ?? original;
        if (current && sameTopic(current, topic)) continue;
        changed++;
        if (original && sameTopic(original, topic)) map.delete(topic.id);
        else map.set(topic.id, topic);
      }
      if (changed) store([...map.values()]);
      return changed;
    },
    [store],
  );

  const value = useMemo<ContentApi | null>(() => {
    if (!overrides) return null;
    const merged = mergeTopics(builtinTopics, overrides);
    const picked = booksKey === undefined ? null : new Set(booksKey.split(','));
    const topics = picked ? merged.filter((t) => !allBooks.has(t.id) || picked.has(t.id)) : merged;
    return {
      topics,
      testTopics: allTests,
      byId: Object.fromEntries([...merged, ...allTests].map((t) => [t.id, t])),
      edited: new Set(overrides.map((t) => t.id)),
      isBuiltin: (id) => builtinById.has(id),
      saveTopic: (topic) => void upsert([parseTopic(topic)]),
      resetTopic: (id) => store(ref.current.filter((t) => t.id !== id)),
      importJson: (json) => {
        const { topics: incoming, errors } = parseImport(json);
        return { changed: upsert(incoming), errors };
      },
      exportAll: () => exportText(`maturita-quest-ucivo-${new Date().toISOString().slice(0, 10)}.json`, exportJson(topics)),
    };
  }, [overrides, store, upsert, booksKey]);

  if (!value) return <div className="grid h-screen place-items-center text-muted">Načítám učivo…</div>;
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}
