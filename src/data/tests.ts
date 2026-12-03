// Sekce Testy: školní testy, na které se zrovna učím. Nový test = nový datový soubor + řádek sem (nejnovější nahoru).
import type { Topic } from '../types';
import { testDas } from './test-das';
import { testDhcp } from './test-dhcp';

export interface SchoolTest {
  id: string;
  title: string;
  /** Den testu (YYYY-MM-DD), null = bez termínu. */
  date: string | null;
  note: string;
  topics: Topic[];
}

export const SCHOOL_TESTS: SchoolTest[] = [
  { id: 'dhcp', title: 'DHCP', date: '2026-12-03', note: 'DAS – podle školního podkladu DHCP2.docx', topics: testDhcp },
  { id: 'das', title: 'Maturita DAS – otázky 1–20', date: null, note: 'Od všeho něco, ať to stačí na trojku', topics: testDas },
];

export const testOf = (topicId: string) => SCHOOL_TESTS.find((t) => t.topics.some((x) => x.id === topicId));
