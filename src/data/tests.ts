// Sekce Testy: školní testy, na které se zrovna učím. Nový test = nový datový soubor + řádek sem (nejnovější nahoru).
import type { Topic } from '../types';
import { testDas } from './test-das';

export interface SchoolTest {
  id: string;
  title: string;
  /** Den testu (YYYY-MM-DD), null = bez termínu. */
  date: string | null;
  note: string;
  topics: Topic[];
}

export const SCHOOL_TESTS: SchoolTest[] = [
  { id: 'das', title: 'Maturita DAS – otázky 1–20', date: null, note: 'Od všeho něco, ať to stačí na trojku', topics: testDas },
];

export const testOf = (topicId: string) => SCHOOL_TESTS.find((t) => t.topics.some((x) => x.id === topicId));
