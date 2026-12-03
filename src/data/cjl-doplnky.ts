// Body šablony k četbě, které původních 21 knih ještě nemělo: vypravěč, aktuálnost a tvorba autora.
import type { BookInfo } from '../types';

type Doplnek = Pick<BookInfo, 'narrator' | 'relevance' | 'authorWork'>;

export const KNIHY_DOPLNKY: Record<string, Doplnek> = {
  'cjl-promena': {
    narrator: '**er-forma**, nezaujatý vypravěč, děj vidíme hlavně Řehořovýma očima',
    relevance: 'i dnes bývá člověk ceněn hlavně podle výkonu a peněz; kdo onemocní nebo přestane vydělávat, snadno se ocitne sám.',
    authorWork: 'psal o úzkosti, vině a bezmoci jednotlivce proti nesmyslnému světu, za života vydal málo; další díla: Proces, Zámek, Nezvěstný (Amerika), Dopis otci',
  },
  'cjl-havran': {
    narrator: '**lyrický subjekt** v ich-formě – truchlící muž sám vypráví',
    relevance: 'smutek po ztrátě blízkého a neschopnost se s ní smířit zná každý.',
    authorWork: 'zakladatel detektivky a mistr hororové povídky, psal i teorii poezie; další díla: Jáma a kyvadlo, Vraždy v ulici Morgue, Zánik domu Usherů, Černý kocour',
  },
  'cjl-jama': {
    narrator: '**ich-forma** – vypráví sám vězeň, oběť inkvizice',
    relevance: 'mučení, strach a bezmoc vůči moci existují ve světě dodnes.',
    authorWork: 'zakladatel detektivky a mistr hororové povídky; další díla: Havran, Vraždy v ulici Morgue, Zlatý brouk, Zánik domu Usherů',
  },
  'cjl-lakomec': {
    narrator: 'drama nemá vypravěče – děj nesou **dialogy** postav',
    relevance: 'chamtivost a láska k penězům víc než k lidem kazí vztahy i dnes.',
    authorWork: 'herec, režisér a autor komedií, které kritizují lidské vady (pokrytectví, lakotu, snobství); další díla: Tartuffe, Zdravý nemocný, Misantrop, Don Juan',
  },
  'cjl-romeo': {
    narrator: 'drama nemá vypravěče – **dialogy**, prolog pronáší sbor',
    relevance: 'nenávist mezi rodinami, skupinami či národy pořád ničí životy mladých lidí.',
    authorWork: 'psal tragédie, komedie a historické hry, ale i sonety; další díla: Hamlet, Macbeth, Othello, Král Lear, Sen noci svatojánské',
  },
  'cjl-zkroceni': {
    narrator: 'drama nemá vypravěče – **dialogy**, rámec s opilým Kryštofem Slyem',
    relevance: 'otázka rovnosti v manželství a role mužů a žen se řeší dodnes.',
    authorWork: 'psal tragédie, komedie a historické hry; další díla: Romeo a Julie, Hamlet, Sen noci svatojánské, Večer tříkrálový',
  },
  'cjl-lavra': {
    narrator: '**er-forma**, vypravěč-vyprávěč veršované satiry',
    relevance: 'mocní se pořád snaží zakrývat nepříjemnou pravdu a umlčovat ty, kdo ji říkají.',
    authorWork: 'novinář a satirik, bojoval za svobodu a byl vyhnán do Brixenu; další díla: Tyrolské elegie, Křest svatého Vladimíra, Epigramy',
  },
  'cjl-1984': {
    narrator: '**er-forma**, vypravěč sleduje Winstona a jeho myšlenky',
    relevance: 'sledování lidí, propaganda a falešné zprávy jsou dnes snadnější než kdy dřív.',
    authorWork: 'novinář, bojoval ve Španělsku, kritizoval diktatury a lež; další díla: Farma zvířat, Hold Katalánsku, Na dně v Paříži a Londýně',
  },
  'cjl-farma': {
    narrator: '**er-forma**, vypravěč jako v bajce',
    relevance: 'revoluce a hnutí se dodnes zvrhávají, když se jejich vůdci dostanou k moci.',
    authorWork: 'kritik totalitních režimů a propagandy; další díla: 1984, Hold Katalánsku, eseje o jazyce a politice',
  },
  'cjl-bila-nemoc': {
    narrator: 'drama nemá vypravěče – **dialogy**',
    relevance: 'diktátoři pořád vyvolávají války a pandemie ukázaly, jak nemoc mění společnost.',
    authorWork: 'novinář, demokrat a humanista, varoval před fašismem a zneužitím techniky; další díla: R.U.R., Matka, Válka s mloky, Krakatit, Povídky z jedné a druhé kapsy',
  },
  'cjl-rur': {
    narrator: 'drama nemá vypravěče – **dialogy**',
    relevance: 'roboti a umělá inteligence jsou dnes skutečnost a otázka, co nás dělá lidmi, je aktuálnější než kdy dřív.',
    authorWork: 'varoval před zneužitím vědy a techniky, psal romány, dramata, povídky i fejetony; další díla: Bílá nemoc, Válka s mloky, Krakatit, Věc Makropulos',
  },
  'cjl-vlaky': {
    narrator: '**ich-forma** – vypráví Miloš Hrma',
    relevance: 'dospívání, nejistota v lásce a odvaha v těžké době zůstávají stejné.',
    authorWork: 'psal o „pábitelích“ – obyčejných lidech s neobyčejným vyprávěním, dlouhými souvětími; další díla: Postřižiny, Obsluhoval jsem anglického krále, Příliš hlučná samota',
  },
  'cjl-postriziny': {
    narrator: '**ich-forma** – vypráví Maryška',
    relevance: 'nový čas pořád mění zaběhnutý život a lidé se musí rozhodnout, jestli mu jít naproti.',
    authorWork: 'mistr vyprávění o obyčejných lidech a krásných maličkostech; další díla: Ostře sledované vlaky, Obsluhoval jsem anglického krále, Slavnosti sněženek',
  },
  'cjl-mysi': {
    narrator: '**er-forma**, objektivní vypravěč jako u divadla',
    relevance: 'samota, sny o vlastním domově a odmítání slabších a jiných jsou stále skutečné.',
    authorWork: 'psal o chudých dělnících v Kalifornii a jejich snech; Nobelova cena 1962; další díla: Hrozny hněvu, Na východ od ráje, Pláň Tortilla',
  },
  'cjl-gatsby': {
    narrator: '**ich-forma** – vypráví Nick Carraway, svědek děje',
    relevance: 'honba za penězi a dokonalou image na sítích je stejná jako honba za americkým snem.',
    authorWork: 'kronikář „jazzového věku“ 20. let, ztracená generace; další díla: Něžná je noc, Na prahu ráje, Poslední magnát',
  },
  'cjl-stred-zeme': {
    narrator: '**ich-forma** – vypráví synovec Axel',
    relevance: 'touha poznávat neznámé a vědecká zvídavost pohánějí lidi dodnes.',
    authorWork: 'otec vědeckofantastických a dobrodružných románů, předpověděl mnoho vynálezů; další díla: Dvacet tisíc mil pod mořem, Tajuplný ostrov, Cesta kolem světa za 80 dní',
  },
  'cjl-80-dni': {
    narrator: '**er-forma**, vševědoucí vypravěč',
    relevance: 'cestování a sázky s časem lákají dodnes, jen máme rychlejší dopravu.',
    authorWork: 'otec vědeckofantastických a dobrodružných románů; další díla: Cesta do středu Země, Dvacet tisíc mil pod mořem, Tajuplný ostrov',
  },
  'cjl-onegin': {
    narrator: '**er-forma** s autorským vypravěčem, který komentuje děj a mluví ke čtenáři',
    relevance: 'nuda, sobectví a promarněné příležitosti v lásce jsou nadčasové.',
    authorWork: 'zakladatel moderní ruské literatury, psal poezii, prózu i dramata; zemřel po souboji; další díla: Kapitánská dcerka, Boris Godunov, Piková dáma',
  },
  'cjl-hodina': {
    narrator: '**lyrický subjekt** – básník mluví v ich-formě',
    relevance: 'sociální nespravedlnost a touha po lepším světě oslovují i dnešní mladé.',
    authorWork: 'představitel proletářské poezie, zemřel ve 24 letech na tuberkulózu; další díla: Host do domu, Balady (Balada o nenarozeném dítěti), Epitaf',
  },
  'cjl-krysar': {
    narrator: '**er-forma**, vypravěč mimo děj',
    relevance: 'svět pořád svádějí „krysaři“ – manipulátoři, za kterými jdou davy.',
    authorWork: 'básník, prozaik a novinář, nacionalista a skeptik; další díla: Zmoudření Dona Quijota, Milá sedmi loupežníků, básně Země mluví',
  },
  'cjl-maj': {
    narrator: '**lyrický subjekt** i vypravěč v er-formě; ve 4. zpěvu promlouvá sám básník (Hynek)',
    relevance: 'otázky smyslu života, smrti a viny si klade každý mladý člověk.',
    authorWork: 'hlavní představitel českého romantismu, zemřel ve 25 letech; další díla: Cikáni, Křivoklad, Marinka, Pouť krkonošská',
  },
};
