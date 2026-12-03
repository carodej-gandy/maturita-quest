// Praktická maturitní práce: úkoly rozdělené po měsících říjen–únor, podle druhu projektu.
import type { ProjectKind } from '../types';

export interface Milestone {
  id: string;
  text: string;
  xp: number;
}

export interface Phase {
  id: string;
  title: string;
  icon: string;
  milestones: Milestone[];
}

const month = (id: string, icon: string, title: string, items: [string, number][]): Phase => ({
  id,
  icon,
  title,
  milestones: items.map(([text, xp], i) => ({ id: `${id}-${i + 1}`, text, xp })),
});

const film: Phase[] = [
  month('f-10', '🍂', 'Říjen – nápad a příprava', [
    ['Námět a logline (o čem to je v jedné větě)', 60],
    ['Synopse a scénář s popisem nálady', 100],
    ['Reference a moodboard (světlo, barvy, prostředí)', 60],
    ['Storyboard klíčových záběrů', 150],
    ['Shot list a harmonogram do odevzdání', 80],
  ]),
  month('f-11', '🧱', 'Listopad – modelování', [
    ['Blockout scén ve správném měřítku', 80],
    ['Hlavní budova / prostředí', 200],
    ['Rekvizity a detaily', 120],
    ['Model postavy s čistou topologií', 200],
    ['UV rozbalení, materiály a textury', 150],
  ]),
  month('f-12', '🦴', 'Prosinec – rig a animace', [
    ['Rig postavy (armatura) a skin váhy', 200],
    ['Animatik z náhledů (timing záběrů)', 100],
    ['Animace postavy', 250],
    ['Animace kamery a objektů', 150],
    ['Dokumentace: úvod, cíle a použité technologie', 100],
  ]),
  month('f-01', '💡', 'Leden – světlo, render, zvuk', [
    ['Světelný návrh a atmosféra (mlha, volumetrika)', 120],
    ['Testovací snímky všech záběrů', 80],
    ['Finální render sekvencí', 250],
    ['Zvukové efekty a hudba (s licencemi)', 100],
    ['Střih, color grading, titulky a export', 150],
  ]),
  month('f-02', '🎓', 'Únor – dokumentace a obhajoba', [
    ['Popis postupu se snímky obrazovky', 200],
    ['Závěr, citace a zdroje (ČSN ISO 690)', 100],
    ['Formální úprava podle pokynů školy a odevzdání', 100],
    ['Prezentace k obhajobě', 150],
    ['Zkouška obhajoby nahlas se stopkami a odpovědi na otázky komise', 150],
  ]),
];

const general: Phase[] = [
  month('g-10', '🍂', 'Říjen – zadání a plán', [
    ['Téma a zadání schválené vedoucím práce', 80],
    ['Cíle: co přesně bude projekt umět', 80],
    ['Výběr technologií a nástrojů', 60],
    ['Harmonogram do odevzdání', 60],
    ['Založení projektu a záloh / Gitu', 60],
  ]),
  month('g-11', '📐', 'Listopad – návrh a základ', [
    ['Návrh (schéma, wireframe, databáze…)', 120],
    ['Základní kostra projektu běží', 120],
    ['První hlavní funkce hotová', 150],
    ['Konzultace s vedoucím práce', 60],
  ]),
  month('g-12', '🛠️', 'Prosinec – hlavní funkce', [
    ['Všechny hlavní funkce hotové', 250],
    ['Vzhled a uživatelské rozhraní', 120],
    ['Dokumentace: úvod, cíle a použité technologie', 100],
  ]),
  month('g-01', '🧪', 'Leden – dokončení a testování', [
    ['Další funkce a vylepšení', 150],
    ['Otestovat všechny funkce', 100],
    ['Opravit nalezené chyby', 120],
    ['Dokumentace: popis postupu se snímky obrazovky', 200],
  ]),
  month('g-02', '🎓', 'Únor – odevzdání a obhajoba', [
    ['Finální verze připravená k odevzdání', 120],
    ['Závěr, citace a zdroje (ČSN ISO 690)', 100],
    ['Formální úprava podle pokynů školy a odevzdání', 100],
    ['Prezentace k obhajobě', 150],
    ['Zkouška obhajoby nahlas se stopkami a odpovědi na otázky komise', 150],
  ]),
];

export const PROJECT_KINDS: Record<ProjectKind, { label: string; hint: string; phases: Phase[] }> = {
  general: { label: 'Obecný projekt', hint: 'Web, aplikace, hra, síť, hardware… Úkoly po měsících od října do února.', phases: general },
  film: { label: '3D animace / film', hint: 'Scénář, modely, animace, render, zvuk. Úkoly po měsících od října do února.', phases: film },
};

/** Všechny milníky obou druhů projektu. */
export const allMilestones = [...film, ...general].flatMap((p) => p.milestones);
