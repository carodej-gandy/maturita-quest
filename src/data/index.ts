// Veškeré vestavěné učivo na jednom místě.
import type { SubjectId, Topic } from '../types';
import { cjlTeorie, cjlTropy } from './cjl-teorie';
import { cjl1 } from './cjl1';
import { cjl2 } from './cjl2';
import { cjl3 } from './cjl3';
import { CETBA, SECTIONS } from './cetba';
import { cjlDo18 } from './cjl-do18';
import { cjl19a } from './cjl-19a';
import { cjl19b } from './cjl-19b';
import { cjl20a } from './cjl-20a';
import { cjl20b } from './cjl-20b';
import { cjl20c } from './cjl-20c';
import { cjl20d } from './cjl-20d';
import { cjlCzA } from './cjl-cz-a';
import { cjlCzB } from './cjl-cz-b';
import { cjlCzC } from './cjl-cz-c';
import { KNIHY_DOPLNKY } from './cjl-doplnky';
import { dasBase } from './das-base';
import { dasInfrastruktura } from './das-infrastruktura';
import { dasServices } from './das-services';
import { dasSwitchingRouting } from './das-switching-routing';
import { dasZaklady } from './das-zaklady';
import { english } from './english';
import { OKRUHY_DAS, OKRUHY_POV, type Okruh } from './okruhy';
import { povDb } from './pov-db';
import { povHardware } from './pov-hardware';
import { povLogic } from './pov-logic';
import { povOs } from './pov-os';
import { povSkola } from './pov-skola';

// Knihy jdou v pořadí a pod oddíly školního seznamu četby (cetba.ts).
const section = new Map(CETBA.map((b, i) => [b.id, { i, name: SECTIONS[b.section].name }]));
const books = [...cjl1, ...cjl2, ...cjl3, ...cjlDo18, ...cjl19a, ...cjl19b, ...cjl20a, ...cjl20b, ...cjl20c, ...cjl20d, ...cjlCzA, ...cjlCzB, ...cjlCzC]
  .map((t) => ({ ...t, group: section.get(t.id)!.name, book: t.book && { ...t.book, ...KNIHY_DOPLNKY[t.id] } }))
  .sort((a, b) => section.get(a.id)!.i - section.get(b.id)!.i);

// Teorie se v učení prokládá s prvními knihami, ať člověk nezačíná jen pojmy.
const czech = [books[0], cjlTeorie, books[1], cjlTropy, ...books.slice(2)];

// POV a DAS jdou v pořadí a pod názvy školních okruhů („3) Paměťová zařízení“).
function byOkruhy(okruhy: Okruh[], topics: Topic[]): Topic[] {
  const byId = new Map(topics.map((t) => [t.id, t]));
  return okruhy.flatMap(([name, ids], i) => ids.map((id) => ({ ...byId.get(id)!, group: `${i + 1}) ${name}` })));
}

export const builtinTopics: Topic[] = [
  ...czech,
  ...byOkruhy(OKRUHY_POV, [...povHardware, ...povOs, ...povDb, ...povLogic, ...povSkola]),
  ...byOkruhy(OKRUHY_DAS, [...dasBase, ...dasSwitchingRouting, ...dasServices, ...dasZaklady, ...dasInfrastruktura]),
  ...english,
];

export const bookIds = books.map((t) => t.id);

export const SUBJECTS: Record<SubjectId, { name: string; short: string; phrase: string; color: string }> = {
  cjl: { name: 'Český jazyk a literatura', short: 'ČJL', phrase: 'Dneska jedeme češtinu', color: '#f472b6' },
  pov: { name: 'Počítačové vybavení', short: 'POV', phrase: 'Dneska železo a systémy', color: '#60a5fa' },
  das: { name: 'Datové sítě', short: 'DAS', phrase: 'Dneska sítě', color: '#34d399' },
  en: { name: 'Anglický jazyk', short: 'AJ', phrase: 'Today it’s English', color: '#fbbf24' },
};
