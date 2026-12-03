// Školní seznam maturitní četby SPŠ Ústí n. L. (knihovna.ladislavpokorny.cz/maturita, verze 2.1 z 24. 10. 2026).
// Pořadí, oddíly i pravidla jsou podle školy. Id odkazuje na téma v appce.

export type Section = 'do18' | 'st19' | 'svet20' | 'cz20';
export type Form = 'próza' | 'poezie' | 'drama';

export interface CetbaItem {
  id: string;
  title: string;
  author: string;
  section: Section;
  form: Form;
}

export const SECTIONS: Record<Section, { name: string; min: number }> = {
  do18: { name: 'Světová a česká literatura do konce 18. století', min: 2 },
  st19: { name: 'Světová a česká literatura 19. století', min: 3 },
  svet20: { name: 'Světová literatura 20. a 21. století', min: 4 },
  cz20: { name: 'Česká literatura 20. a 21. století', min: 5 },
};

/** Pravidla výběru: 20 děl, z každé formy aspoň 2, od jednoho autora nejvýš 2. */
export const RULES = { total: 20, perForm: 2, perAuthor: 2 };

const raw: [Section, Form, string, string, string][] = [
  ['do18', 'próza', 'Defoe, Daniel', 'Robinson Crusoe', 'robinson'],
  ['do18', 'próza', 'Diderot, Denis', 'Jeptiška', 'jeptiska'],
  ['do18', 'drama', 'Goldoni, Carlo', 'Sluha dvou pánů', 'sluha'],
  ['do18', 'drama', 'Molière', 'Lakomec', 'lakomec'],
  ['do18', 'drama', 'Shakespeare, William', 'Romeo a Julie', 'romeo'],
  ['do18', 'drama', 'Shakespeare, William', 'Zkrocení zlé ženy', 'zkroceni'],
  ['do18', 'próza', 'Swift, Jonathan', 'Gulliverovy cesty', 'gulliver'],
  ['st19', 'poezie', 'Baudelaire, Charles', 'Květy zla', 'kvety-zla'],
  ['st19', 'próza', 'Dickens, Charles', 'Nadějné vyhlídky', 'vyhlidky'],
  ['st19', 'próza', 'Dostojevskij, Fjodor Michajlovič', 'Zločin a trest', 'zlocin'],
  ['st19', 'próza', 'Dumas, Alexandre', 'Hrabě Monte Christo', 'monte-christo'],
  ['st19', 'poezie', 'Erben, Karel Jaromír', 'Kytice', 'kytice'],
  ['st19', 'poezie', 'Havlíček, Karel Borovský', 'Král Lávra', 'lavra'],
  ['st19', 'poezie', 'Mácha, Karel Hynek', 'Máj', 'maj'],
  ['st19', 'drama', 'Mrštíkové, Alois a Vilém', 'Maryša', 'marysa'],
  ['st19', 'próza', 'Němcová, Božena', 'Divá Bára', 'diva-bara'],
  ['st19', 'próza', 'Neruda, Jan', 'Povídky malostranské', 'malostranske'],
  ['st19', 'próza', 'Poe, Edgar Allan', 'Jáma a kyvadlo a jiné povídky', 'jama'],
  ['st19', 'poezie', 'Poe, Edgar Allan', 'Havran a jiné básně', 'havran'],
  ['st19', 'poezie', 'Puškin, Alexandr Sergejevič', 'Evžen Oněgin', 'onegin'],
  ['st19', 'próza', 'Shelleyová, Mary', 'Frankenstein', 'frankenstein'],
  ['st19', 'próza', 'Verne, Jules', 'Cesta do středu Země', 'stred-zeme'],
  ['st19', 'próza', 'Verne, Jules', 'Cesta kolem světa za 80 dní', '80-dni'],
  ['st19', 'drama', 'Vrchlický, Jaroslav', 'Noc na Karlštejně', 'karlstejn'],
  ['st19', 'próza', 'Wilde, Oscar', 'Obraz Doriana Graye', 'dorian'],
  ['svet20', 'poezie', 'Apollinaire, Guillaume', 'Alkoholy', 'alkoholy'],
  ['svet20', 'próza', 'Bradbury, Ray', '451 stupňů Fahrenheita', 'fahrenheit'],
  ['svet20', 'próza', 'Brown, Dan', 'Šifra mistra Leonarda', 'sifra'],
  ['svet20', 'próza', 'Camus, Albert', 'Cizinec', 'cizinec'],
  ['svet20', 'próza', 'Coelho, Paulo', 'Alchymista', 'alchymista'],
  ['svet20', 'próza', 'Doyle, Arthur Conan', 'Pes baskervillský', 'baskerville'],
  ['svet20', 'próza', 'Fitzgerald, Francis Scott', 'Velký Gatsby', 'gatsby'],
  ['svet20', 'próza', 'Hemingway, Ernest', 'Stařec a moře', 'starec'],
  ['svet20', 'próza', 'Kafka, Franz', 'Proměna', 'promena'],
  ['svet20', 'próza', 'Kesey, Ken', 'Vyhoďme ho z kola ven', 'kukacci'],
  ['svet20', 'próza', 'Kerouac, Jack', 'Na cestě', 'na-ceste'],
  ['svet20', 'próza', 'King, Stephen', 'Carrie', 'carrie'],
  ['svet20', 'próza', 'King, Stephen', 'Řbitov zviřátek', 'rbitov'],
  ['svet20', 'próza', 'Lewis, Clive Staples', 'Letopisy Narnie – Lev, čarodějnice a skříň', 'narnie'],
  ['svet20', 'próza', 'Nabokov, Vladimir', 'Lolita', 'lolita'],
  ['svet20', 'próza', 'Orwell, George', '1984', '1984'],
  ['svet20', 'próza', 'Orwell, George', 'Farma zvířat', 'farma'],
  ['svet20', 'próza', 'Remarque, Erich Maria', 'Na západní frontě klid', 'fronta'],
  ['svet20', 'próza', 'Rolland, Romain', 'Petr a Lucie', 'petr-lucie'],
  ['svet20', 'próza', 'Rowlingová, J. K.', 'Harry Potter a relikvie smrti', 'potter'],
  ['svet20', 'próza', 'Saint-Exupéry, Antoine de', 'Malý princ', 'princ'],
  ['svet20', 'próza', 'Sapkowski, Andrzej', 'Zaklínač', 'zaklinac'],
  ['svet20', 'drama', 'Shaw, George Bernard', 'Pygmalion', 'pygmalion'],
  ['svet20', 'próza', 'Schlink, Bernhard', 'Předčítač', 'predcitac'],
  ['svet20', 'próza', 'Steinbeck, John', 'O myších a lidech', 'mysi'],
  ['svet20', 'próza', 'Styron, William', 'Sophiina volba', 'sophie'],
  ['svet20', 'próza', 'Tolkien, John Ronald Reuel', 'Hobit', 'hobit'],
  ['svet20', 'próza', 'Tolkien, John Ronald Reuel', 'Pán prstenů – I. Společenstvo prstenu', 'pan-prstenu'],
  ['cz20', 'poezie', 'Bezruč, Petr', 'Slezské písně', 'slezske'],
  ['cz20', 'drama', 'Čapek, Karel', 'Bílá nemoc', 'bila-nemoc'],
  ['cz20', 'drama', 'Čapek, Karel', 'Matka', 'matka'],
  ['cz20', 'drama', 'Čapek, Karel', 'RUR', 'rur'],
  ['cz20', 'próza', 'Drda, Jan', 'Němá barikáda', 'barikada'],
  ['cz20', 'próza', 'Dyk, Viktor', 'Krysař', 'krysar'],
  ['cz20', 'próza', 'Formánek, Josef', 'Prsatý muž a zloděj příběhů', 'prsaty'],
  ['cz20', 'próza', 'Fuks, Ladislav', 'Spalovač mrtvol', 'spalovac'],
  ['cz20', 'drama', 'Havel, Václav', 'Audience', 'audience'],
  ['cz20', 'próza', 'Hašek, Jaroslav', 'Osudy dobrého vojáka Švejka za světové války (1. díl)', 'svejk'],
  ['cz20', 'próza', 'Hrabal, Bohumil', 'Obsluhoval jsem anglického krále', 'kral'],
  ['cz20', 'próza', 'Hrabal, Bohumil', 'Ostře sledované vlaky', 'vlaky'],
  ['cz20', 'próza', 'Hrabal, Bohumil', 'Postřižiny', 'postriziny'],
  ['cz20', 'próza', 'Kundera, Milan', 'Směšné lásky', 'smesne-lasky'],
  ['cz20', 'próza', 'Lustig, Arnošt', 'Modlitba pro Kateřinu Horovitzovou', 'horovitzova'],
  ['cz20', 'próza', 'Olbracht, Ivan', 'Nikola Šuhaj loupežník', 'suhaj'],
  ['cz20', 'próza', 'Otčenášek, Jan', 'Romeo, Julie a tma', 'romeo-tma'],
  ['cz20', 'próza', 'Pavel, Ota', 'Smrt krásných srnců', 'srnci'],
  ['cz20', 'poezie', 'Seifert, Jaroslav', 'Na vlnách TSF', 'tsf'],
  ['cz20', 'drama', 'Smoljak, Ladislav + Svěrák, Zdeněk', 'Vyšetřování ztráty třídní knihy', 'tridni-kniha'],
  ['cz20', 'próza', 'Viewegh, Michal', 'Výchova dívek v Čechách', 'vychova-divek'],
  ['cz20', 'poezie', 'Wolker, Jiří', 'Těžká hodina', 'hodina'],
];

export const CETBA: CetbaItem[] = raw.map(([section, form, author, title, slug]) => ({ id: `cjl-${slug}`, title, author, section, form }));

/** Knihy, které měl původní autor appky (staré uložené soubory je dostanou předvybrané). */
export const ORIGINAL_BOOKS = [
  'cjl-promena', 'cjl-havran', 'cjl-jama', 'cjl-lakomec', 'cjl-romeo', 'cjl-zkroceni', 'cjl-lavra', 'cjl-1984', 'cjl-farma', 'cjl-bila-nemoc', 'cjl-rur',
  'cjl-vlaky', 'cjl-postriziny', 'cjl-mysi', 'cjl-gatsby', 'cjl-stred-zeme', 'cjl-80-dni', 'cjl-onegin', 'cjl-hodina', 'cjl-krysar', 'cjl-maj',
];

/** Co ještě chybí ke splnění pravidel výběru (prázdné = splněno). */
export function missingRules(picked: string[]): string[] {
  const items = CETBA.filter((b) => picked.includes(b.id));
  const out: string[] = [];
  if (items.length !== RULES.total) out.push(`vybrat přesně ${RULES.total} děl (máš ${items.length})`);
  for (const [id, s] of Object.entries(SECTIONS)) {
    const n = items.filter((b) => b.section === id).length;
    if (n < s.min) out.push(`${s.name}: aspoň ${s.min} (máš ${n})`);
  }
  for (const form of ['drama', 'poezie', 'próza'] as Form[]) {
    const n = items.filter((b) => b.form === form).length;
    if (n < RULES.perForm) out.push(`${form}: aspoň ${RULES.perForm} (máš ${n})`);
  }
  const byAuthor = new Map<string, number>();
  for (const b of items) for (const a of b.author.split(' + ')) byAuthor.set(a, (byAuthor.get(a) ?? 0) + 1);
  for (const [a, n] of byAuthor) if (n > RULES.perAuthor) out.push(`od autora ${a} nejvýš ${RULES.perAuthor} (máš ${n})`);
  return out;
}
