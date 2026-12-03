import { createContext, useContext } from 'react';
import type { LabKind, SubjectId } from './types';

export type View =
  | { name: 'home' }
  | { name: 'library'; subject?: SubjectId }
  | { name: 'topic'; topicId: string }
  | { name: 'mission'; topicId: string; skipInfo?: boolean; sprint?: boolean }
  | { name: 'sprint' }
  | { name: 'games' }
  | { name: 'cards'; topicId?: string }
  | { name: 'speed'; topicId?: string }
  | { name: 'match'; topicId?: string }
  | { name: 'lab'; kind?: LabKind }
  | { name: 'boss'; topicId?: string }
  | { name: 'project' }
  | { name: 'test'; testId?: string }
  | { name: 'testquiz'; testId: string }
  | { name: 'setup' }
  | { name: 'shop' }
  | { name: 'profile' }
  | { name: 'editor'; topicId?: string };

/** Obrazovky bez postranního menu, ať nic neodvádí pozornost. */
export const FOCUS_VIEWS: View['name'][] = ['mission', 'sprint', 'cards', 'speed', 'match', 'lab', 'boss', 'testquiz'];

export const NavContext = createContext<(view: View) => void>(() => {});
export const useNav = () => useContext(NavContext);
