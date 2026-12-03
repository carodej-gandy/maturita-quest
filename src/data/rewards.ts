// Obchod a achievementy.
import type { Progress } from '../types';
import { levelFor } from '../lib/xp';
import { bookIds } from './index';
import { allMilestones } from './project';

export const FREEZE_PRICE = 120;
export const MAX_FREEZES = 5;

export interface ShopTheme {
  id: string;
  name: string;
  price: number;
  swatch: [string, string, string];
}

export const themes: ShopTheme[] = [
  { id: 'midnight', name: 'Midnight', price: 0, swatch: ['#0d0f17', '#7c5cff', '#22d3ee'] },
  { id: 'cyberpunk', name: 'Cyberpunk Neon', price: 300, swatch: ['#0b0016', '#ff2bd6', '#00f0ff'] },
  { id: 'gothic', name: 'Dark Gothic', price: 350, swatch: ['#0c0a0e', '#a855f7', '#c9b8a8'] },
  { id: 'bloodmoon', name: 'Blood Moon', price: 400, swatch: ['#110506', '#e11d48', '#fb923c'] },
  { id: 'matrix', name: 'Matrix Terminal', price: 450, swatch: ['#020a04', '#00e05a', '#a3ff8f'] },
  { id: 'synthwave', name: 'Retro Synthwave', price: 500, swatch: ['#1b0b30', '#ff6ec7', '#ffd319'] },
];

export const badges = [
  { id: 'badge-coffee', icon: '☕', name: 'Kofeinový overclock', price: 150 },
  { id: 'badge-brain', icon: '🧠', name: 'Velký mozek', price: 250 },
  { id: 'badge-owl', icon: '🦉', name: 'Noční admin', price: 300 },
  { id: 'badge-ghost', icon: '👻', name: 'Hororový režisér', price: 350 },
  { id: 'badge-dragon', icon: '🐉', name: 'Krotitel komise', price: 500 },
  { id: 'badge-crown', icon: '👑', name: 'Král potítka', price: 1000 },
];

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  desc: string;
  coins: number;
  check: (p: Progress) => boolean;
}

const a = (id: string, icon: string, title: string, desc: string, coins: number, check: (p: Progress) => boolean): Achievement => ({
  id,
  icon,
  title,
  desc,
  coins,
  check,
});

export const achievements: Achievement[] = [
  a('first-mission', '🚀', 'První krok', 'Dokonči první misi', 20, (p) => p.stats.missions >= 1),
  a('missions-10', '🎯', 'Rozjetý vlak', 'Dokonči 10 misí', 50, (p) => p.stats.missions >= 10),
  a('missions-50', '🏅', 'Stroj na mise', 'Dokonči 50 misí', 150, (p) => p.stats.missions >= 50),
  a('streak-3', '🔥', 'Rozehřátí', 'Série 3 dny v řadě', 30, (p) => p.bestStreak >= 3),
  a('streak-7', '📅', 'Týdenní válečník', 'Série 7 dní', 80, (p) => p.bestStreak >= 7),
  a('streak-30', '🏆', 'Železná disciplína', 'Série 30 dní', 300, (p) => p.bestStreak >= 30),
  a('combo-5', '⚡', 'Zahřátý procesor', '5 správně v řadě', 20, (p) => p.stats.maxCombo >= 5),
  a('combo-10', '💥', 'OVERDRIVE!', '10 správně v řadě', 50, (p) => p.stats.maxCombo >= 10),
  a('combo-25', '🌋', 'Neporazitelný', '25 správně v řadě', 150, (p) => p.stats.maxCombo >= 25),
  a('correct-100', '💯', 'Stovka v kapse', '100 správných odpovědí', 60, (p) => p.stats.correct >= 100),
  a('correct-500', '📚', 'Chodící encyklopedie', '500 správných odpovědí', 150, (p) => p.stats.correct >= 500),
  a('correct-1500', '🧙', 'Mudrc', '1500 správných odpovědí', 400, (p) => p.stats.correct >= 1500),
  a('subjects-all', '🧭', 'Všeuměl', 'Naučené téma z každého předmětu', 60, (p) =>
    ['cjl-', 'pov-', 'das-', 'en-'].every((prefix) => Object.keys(p.learned).some((id) => id.startsWith(prefix))),
  ),
  a('books-all', '📖', 'Knihomol', 'Naučené všechny knihy ze seznamu', 200, (p) => bookIds.every((id) => p.learned[id])),
  a('speed-15', '🏎️', 'Blesk', '15 správně v 60s bleskovce', 50, (p) => p.stats.speedBest >= 15),
  a('speed-25', '🚄', 'Nadsvětelná rychlost', '25 správně v bleskovce', 150, (p) => p.stats.speedBest >= 25),
  a('match-fast', '🧩', 'Rychlé prsty', 'Spojovačka pod 15 sekund', 50, (p) => Object.values(p.stats.matchBest).some((t) => t < 15)),
  a('lab-10', '🧮', 'Subnet master', '10 vyřešených úloh v laboratoři', 60, (p) => p.stats.labSolved >= 10),
  a('lab-50', '🛠️', 'Síťový inženýr', '50 úloh v laboratoři', 200, (p) => p.stats.labSolved >= 50),
  a('sprint-5', '⏱️', 'Sprinter', '5 pětiminutovek', 50, (p) => p.stats.sprints >= 5),
  a('boss-1', '🐲', 'Přežil jsi potítko', 'Poraz prvního bosse', 60, (p) => p.stats.bossWins >= 1),
  a('boss-10', '⚔️', 'Lovec komisí', 'Poraz 10 bossů', 250, (p) => p.stats.bossWins >= 10),
  a('project-10', '🎬', 'Tvůrce', '10 milníků maturitní práce', 80, (p) => p.project.done.length >= 10),
  a('project-all', '🍿', 'Premiéra!', 'Všechny milníky maturitní práce', 400, (p) =>
    allMilestones.every((m) => p.project.done.includes(m.id)),
  ),
  a('level-10', '🔌', 'Kabelový mág', 'Dosáhni levelu 10', 100, (p) => levelFor(p.xp) >= 10),
  a('level-25', '🎓', 'Přeživší potítka', 'Dosáhni levelu 25', 250, (p) => levelFor(p.xp) >= 25),
  a('level-50', '👑', 'Maturitní Boss', 'Dosáhni levelu 50', 1000, (p) => levelFor(p.xp) >= 50),
  a('night-owl', '🌙', 'Noční sova', 'Mise po 22. hodině', 30, (p) => p.stats.nightOwl >= 1),
  a('early-bird', '🌅', 'Ranní ptáče', 'Mise před 8. hodinou', 30, (p) => p.stats.earlyBird >= 1),
  a('shop-first', '🛒', 'Shopaholik', 'První nákup v obchodě', 10, (p) => p.stats.purchases >= 1),
];
