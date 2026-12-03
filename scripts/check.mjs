// Samokontrola učiva a herní logiky: `npm test`.
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});

let checks = 0;
const test = (name, fn) => {
  try {
    fn();
    checks++;
  } catch (error) {
    console.error(`✗ ${name}\n  ${error.message}`);
    process.exitCode = 1;
  }
};

try {
  const load = (path) => server.ssrLoadModule(path);
  const { builtinTopics, bookIds } = await load('/src/data/index.ts');
  const { testDas } = await load('/src/data/test-das.ts');
  const { SCHOOL_TESTS } = await load('/src/data/tests.ts');
  const allTests = SCHOOL_TESTS.flatMap((t) => t.topics);
  const { matchSets } = await load('/src/data/match.ts');
  const { ciscoTasks, sqlTasks } = await load('/src/data/cli.ts');
  const { allMilestones } = await load('/src/data/project.ts');
  const { achievements } = await load('/src/data/rewards.ts');
  const content = await load('/src/lib/content.ts');
  const srs = await load('/src/lib/srs.ts');
  const xp = await load('/src/lib/xp.ts');
  const ipv4 = await load('/src/lib/ipv4.ts');
  const { gate } = await load('/src/lib/gate.ts');
  const { addDays } = await load('/src/lib/date.ts');
  const { OKRUHY_POV, OKRUHY_DAS } = await load('/src/data/okruhy.ts');
  const { CETBA, ORIGINAL_BOOKS, missingRules } = await load('/src/data/cetba.ts');
  const sources = await Promise.all(
    ['pov-hardware', 'pov-os', 'pov-db', 'pov-logic', 'pov-skola', 'das-base', 'das-switching-routing', 'das-services', 'das-zaklady', 'das-infrastruktura'].map((name) => load(`/src/data/${name}.ts`)),
  );
  const { defaultProgress, hydrate } = await load('/src/lib/progress.ts');

  const unique = (list, what) => {
    const duplicates = list.filter((x, i) => list.indexOf(x) !== i);
    assert.equal(duplicates.length, 0, `${what} se opakují: ${[...new Set(duplicates)].join(', ')}`);
  };

  test('unikátní id témat a otázek', () => {
    unique([...builtinTopics, ...allTests].map((t) => t.id), 'id témat');
    unique([...builtinTopics, ...allTests].flatMap((t) => t.questions.map((q) => q.id)), 'id otázek');
  });

  for (const topic of [...builtinTopics, ...allTests]) {
    test(`téma ${topic.id}`, () => {
      for (const field of ['title', 'tldr', 'practice', 'trap', 'group']) assert.ok(topic[field], `chybí ${field}`);
      assert.ok(topic.points.length >= 3 && topic.points.length <= 5, `bodů má být 3–5, je ${topic.points.length}`);
      assert.ok(topic.questions.length >= 6, `málo otázek (${topic.questions.length})`);
      assert.ok(topic.pairs.length >= 5, 'málo dvojic');
      unique(topic.pairs.map((p) => p[0]), 'levé strany dvojic');
      unique(topic.pairs.map((p) => p[1]), 'pravé strany dvojic');
      assert.ok(content.outlineFor(topic).length >= 5, 'krátká osnova');
      assert.ok(content.cardsFor(topic).length >= topic.questions.length);
      // Výklad od nuly: IT témata mají přirovnání a postup, knihy celý příběh.
      if (topic.subject === 'pov' || topic.subject === 'das') assert.ok(topic.analogy, 'chybí přirovnání');
      if (topic.book) {
        assert.ok(topic.story?.length >= 4 && topic.why, 'kniha bez příběhu nebo bez „proč“');
        assert.ok(topic.committee?.length >= 4 && topic.committee.every((c) => c.includes('→')), 'otázky komise');
      } else assert.ok(topic.steps?.length >= 4, 'chybí postup krok za krokem');
      assert.ok(topic.glossary?.length >= 3, 'chybí slovníček');
      unique(topic.questions.map((q) => q.q), 'znění otázek');
      for (const q of topic.questions) {
        assert.ok(q.q && q.explain, `otázce chybí text nebo vysvětlení: ${q.q}`);
        assert.ok(q.type === 'tf' ? q.options.length === 2 : q.options.length === 4, `počet možností: ${q.q}`);
        unique(q.options, `možnosti u „${q.q}“`);
        assert.ok(q.correct >= 0 && q.correct < q.options.length, `správná odpověď mimo rozsah: ${q.q}`);
      }
    });
  }

  test('75 knih ze školního seznamu v pořadí, karta podle šablony', () => {
    assert.deepEqual(bookIds, CETBA.map((b) => b.id));
    for (const id of ORIGINAL_BOOKS) assert.ok(bookIds.includes(id), id);
    for (const id of bookIds) {
      const { book } = builtinTopics.find((t) => t.id === id);
      for (const field of ['movement', 'genre', 'setting', 'composition', 'idea', 'context']) assert.ok(book[field], `${id}: ${field}`);
      assert.equal(book.plot.length, 5, `${id}: děj má mít 5 bodů`);
      assert.ok(book.characters.length >= 3 && book.language.length >= 3, `${id}: postavy/jazyk`);
      for (const field of ['narrator', 'relevance', 'authorWork']) assert.ok(book[field], `${id}: šablona – ${field}`);
    }
  });

  test('sady spojovačky', () => {
    unique(matchSets.map((s) => s.id), 'id sad');
    for (const set of matchSets) {
      assert.ok(new Set(set.pairs.map((p) => p[0])).size >= 5 && new Set(set.pairs.map((p) => p[1])).size >= 5, set.id);
    }
    assert.equal(matchSets.find((s) => s.id === 'autor-dilo').pairs.length, 21);
    const ids = new Set(builtinTopics.map((t) => t.id));
    for (const set of matchSets) for (const pair of set.pairs) assert.ok(ids.has(pair[2]), `${set.id}: ${pair[0]} odkazuje na neznámé téma ${pair[2]}`);
  });

  test('doplňovačky příkazů', () => {
    const tasks = [...ciscoTasks, ...sqlTasks];
    unique(tasks.map((t) => t.id), 'id úloh');
    for (const t of tasks) {
      assert.equal(t.prompt.split('___').length, 2, `právě jedno ___ v „${t.prompt}“`);
      assert.ok(t.answers[0] && t.explain, t.id);
    }
  });

  test('sekce Testy: unikátní id, datum ve formátu', () => {
    unique(SCHOOL_TESTS.map((t) => t.id), 'id testů');
    for (const t of SCHOOL_TESTS) assert.ok(t.date === null || /^\d{4}-\d{2}-\d{2}$/.test(t.date), t.id);
  });

  test('Test z DAS: 20 otázek v pořadí', () => {
    assert.equal(testDas.length, 20);
    testDas.forEach((t, i) => assert.ok(t.title.startsWith(`${i + 1})`), t.title));
  });

  test('výběr knih: nový hráč nemá nic, starý soubor dostane původní výběr', () => {
    assert.equal(defaultProgress().setup, null);
    assert.equal(hydrate(null).setup, null);
    assert.deepEqual(hydrate({ xp: 5 }).setup.books, ORIGINAL_BOOKS);
    assert.equal(hydrate({ xp: 5 }).setup.projectKind, 'film');
    const mine = { books: ['cjl-maj'], projectTitle: 'Web', projectKind: 'general' };
    assert.deepEqual(hydrate({ setup: mine }).setup, mine);
  });

  test('pravidla výběru četby', () => {
    assert.ok(missingRules([]).length > 0);
    // 2 + 3 + 4 + 5 z oddílů, drama/poezie/próza aspoň 2, od autora max 2, celkem 20.
    const ok = ['cjl-robinson', 'cjl-lakomec', 'cjl-kytice', 'cjl-maj', 'cjl-marysa', 'cjl-zlocin', 'cjl-dorian', 'cjl-promena', 'cjl-1984', 'cjl-hobit', 'cjl-princ', 'cjl-pygmalion', 'cjl-gatsby', 'cjl-rur', 'cjl-krysar', 'cjl-hodina', 'cjl-vlaky', 'cjl-svejk', 'cjl-audience', 'cjl-srnci'];
    assert.deepEqual(missingRules(ok), []);
    assert.ok(missingRules([...ok.slice(0, 19), 'cjl-bila-nemoc', 'cjl-matka']).some((r) => r.includes('Čapek')));
  });

  test('milníky a achievementy', () => {
    unique(allMilestones.map((m) => m.id), 'id milníků');
    unique(achievements.map((a) => a.id), 'id achievementů');
    const fresh = defaultProgress();
    assert.deepEqual(achievements.filter((a) => a.check(fresh)).map((a) => a.id), []);
  });

  test('export → import nic nezmění, špatný vstup nespadne', () => {
    const { topics, errors } = content.parseImport(content.exportJson(builtinTopics));
    assert.deepEqual(errors, []);
    assert.equal(topics.length, builtinTopics.length);
    for (const [i, topic] of topics.entries()) assert.ok(content.sameTopic(topic, builtinTopics[i]), `liší se ${topic.id}`);
    assert.equal(content.parseImport('{nesmysl').topics.length, 0);
    const bad = content.parseImport(JSON.stringify({ topics: [{ id: 'x', title: 'X', subject: 'cjl', questions: [{ q: 'a', options: ['1'], correct: 0 }] }] }));
    assert.equal(bad.errors.length, 1);
  });

  test('úpravy přepíšou originál a přidají nová témata', () => {
    const changed = { ...builtinTopics[0], title: 'Nový název' };
    const custom = { ...builtinTopics[0], id: 'cjl-vlastni' };
    const merged = content.mergeTopics(builtinTopics, [changed, custom]);
    assert.equal(merged.length, builtinTopics.length + 1);
    assert.equal(merged[0].title, 'Nový název');
  });

  test('denní série a zmrazení', () => {
    let p = { ...defaultProgress(), freezes: 1 };
    p = srs.registerActivity(p, '2027-01-01');
    assert.equal(p.streak, 1);
    p = srs.registerActivity(p, '2027-01-01');
    assert.equal(p.streak, 1, 'druhá mise v týž den sérii nezvyšuje');
    p = srs.registerActivity(p, '2027-01-02');
    assert.equal(p.streak, 2);
    p = srs.registerActivity(p, '2027-01-04');
    assert.equal(p.streak, 3, 'jeden vynechaný den kryje zmrazení');
    assert.equal(p.freezes, 0);
    assert.deepEqual(p.frozenDays, ['2027-01-03']);
    const lost = srs.reconcileStreak(p, '2027-01-07');
    assert.equal(lost.streak, 0);
    assert.equal(srs.registerActivity(lost, '2027-01-07').streak, 1);
    assert.equal(srs.registerActivity(p, '2027-01-02').streak, 3, 'přetočené hodiny sérii nesmažou');
    // přechod na letní čas nesmí „ztratit“ den
    const dst = srs.registerActivity({ ...defaultProgress(), streak: 5, lastActive: '2027-03-27' }, '2027-03-28');
    assert.equal(dst.streak, 6);
  });

  test('rozložené opakování a výběr mise', () => {
    const wrong = srs.reviewItem(undefined, false, '2027-01-01');
    assert.deepEqual([wrong.box, wrong.due], [0, '2027-01-01']);
    const right = srs.reviewItem(wrong, true, '2027-01-01');
    assert.deepEqual([right.box, right.due], [1, '2027-01-02']);
    assert.equal(srs.reviewTopic(undefined, 0.2, '2027-01-01').due, '2027-01-02', 'téma se nevrací týž den');

    const das = builtinTopics.filter((t) => t.subject === 'das');
    const p = defaultProgress();
    assert.equal(srs.pickTopic(builtinTopics, p, 'das', '2027-01-01').id, das[0].id, 'nejdřív první neviděné');
    p.topics[das[0].id] = { box: 2, due: '2027-02-01', missions: 1, score: 1 };
    assert.equal(srs.pickTopic(builtinTopics, p, 'das', '2027-01-02').id, das[1].id);
    p.topics[das[1].id] = { box: 1, due: '2027-01-02', missions: 1, score: 0.4 };
    assert.equal(srs.pickTopic(builtinTopics, p, 'das', '2027-01-02').id, das[1].id, 'téma s chybami má přednost před novým');
    assert.equal(srs.dailyTopic(builtinTopics, defaultProgress(), '2027-01-04').subject, 'cjl', 'pondělí = čeština');
    const questions = srs.pickQuestions(srs.quizItems([builtinTopics[0]]), p, '2027-01-02', 7);
    assert.equal(questions.length, Math.min(7, builtinTopics[0].questions.length));
  });

  test('nejdřív se uč: výběr lekce', () => {
    const p = defaultProgress();
    const day = '2027-01-04';
    const first = srs.pickLesson(builtinTopics, p, 'cjl', day);
    assert.equal(first.id, bookIds[0]);
    p.learned[first.id] = day;
    assert.equal(srs.pickLesson(builtinTopics, p, 'cjl', day).id, 'cjl-teorie', 'další nenaučené v pořadí');

    for (const t of builtinTopics.filter((t) => t.subject === 'das')) p.learned[t.id] = day;
    const other = srs.pickLesson(builtinTopics, p, 'das', day);
    assert.ok(other.subject !== 'das' && !p.learned[other.id], 'hotový předmět → nenaučené odjinud');

    const daily = srs.dailyTopic(builtinTopics, defaultProgress(), day);
    const withDaily = { ...defaultProgress(), daily: { day, topicId: daily.id } };
    assert.notEqual(srs.sprintTopic(builtinTopics, withDaily, day).id, daily.id, 'sprint není dnešní mise');

    for (const t of builtinTopics) p.learned[t.id] = day;
    assert.ok(srs.pickLesson(builtinTopics, p, 'das', day), 'když je vše naučené, opakuje se');
  });

  test('angličtina má jen malou váhu', () => {
    const days = Array.from({ length: 140 }, (_, i) => addDays('2027-01-04', i));
    const daily = days.filter((d) => srs.dailyTopic(builtinTopics, defaultProgress(), d).subject === 'en').length;
    assert.ok(daily > 0 && daily / days.length <= 0.1, `denní mise: ${daily}/140`);

    // 100 pětiminutovek po sobě, každá naučí své téma
    const p = defaultProgress();
    let english = 0;
    for (let i = 0; i < 100; i++) {
      const topic = srs.sprintTopic(builtinTopics, p, '2027-01-04');
      if (topic.subject === 'en') english++;
      p.learned[topic.id] = '2027-01-04';
      p.stats.sprints++;
    }
    assert.ok(english > 0 && english <= 10, `pětiminutovky: ${english}/100`);

    let last = builtinTopics.find((t) => t.subject === 'pov');
    for (let i = 0; i < 20; i++) {
      last = srs.nextTopic(builtinTopics, defaultProgress(), '2027-01-04', last);
      assert.notEqual(last.subject, 'en', 'další lekce angličtinu nevnucuje');
    }
  });

  test('školní okruhy: 26 POV a 25 DAS, žádné téma se neztratí', () => {
    assert.equal(OKRUHY_POV.length, 26);
    assert.equal(OKRUHY_DAS.length, 25);
    for (const [subject, list] of [['pov', OKRUHY_POV], ['das', OKRUHY_DAS]]) {
      const ids = list.flatMap(([, ids]) => ids);
      unique(ids, 'témata v okruzích');
      const mine = builtinTopics.filter((t) => t.subject === subject);
      assert.deepEqual(mine.map((t) => t.id), ids, `pořadí a úplnost okruhů ${subject}`);
    }
    const written = sources.flatMap((module) => Object.values(module).flat()).map((t) => t.id);
    const missing = written.filter((id) => !builtinTopics.some((t) => t.id === id));
    assert.deepEqual(missing, [], 'téma bez okruhu');
  });

  test('nenaučená látka se nezkouší', () => {
    const none = new Set();
    const three = new Set(['a', 'b', 'c']);
    assert.equal(gate({ name: 'speed' }, none).view.name, 'sprint');
    assert.equal(gate({ name: 'speed' }, new Set(['a', 'b'])).view.name, 'sprint');
    assert.equal(gate({ name: 'speed' }, three).view.name, 'speed');
    assert.deepEqual(gate({ name: 'speed', topicId: 'x' }, three).view, { name: 'mission', topicId: 'x' });
    assert.equal(gate({ name: 'speed', topicId: 'a' }, three).view.name, 'speed');
    for (const name of ['match', 'cards', 'boss']) {
      assert.equal(gate({ name }, none).view.name, 'sprint', name);
      assert.equal(gate({ name }, three).view.name, name, name);
    }
    assert.equal(gate({ name: 'home' }, none).view.name, 'home');
  });

  test('XP, levely a kombo', () => {
    assert.equal(xp.levelFor(0), 1);
    assert.equal(xp.levelFor(xp.xpForLevel(10)), 10);
    assert.equal(xp.levelFor(xp.xpForLevel(10) - 1), 9);
    assert.deepEqual([1, 3, 5, 7, 10].map(xp.multiplierFor), [1, 1.5, 2, 3, 5]);
    assert.equal(xp.titleFor(1), 'Chronický prokrastinátor');
    assert.equal(xp.titleFor(10), 'Kabelový mág');
    assert.equal(xp.titleFor(25), 'Přeživší potítka');
    assert.equal(xp.titleFor(50), 'Maturitní Boss');
  });

  test('IPv4 výpočty', () => {
    const r = ipv4.analyze(ipv4.parseIp('192.168.1.77'), 26);
    assert.deepEqual([r.network, r.broadcast, r.first, r.last].map(ipv4.formatIp), ['192.168.1.64', '192.168.1.127', '192.168.1.65', '192.168.1.126']);
    assert.equal(r.hosts, 62);
    assert.equal(ipv4.formatIp(ipv4.maskFor(20)), '255.255.240.0');
    assert.equal(ipv4.formatIp(ipv4.analyze(ipv4.parseIp('172.20.200.9'), 20).broadcast), '172.20.207.255');
    assert.equal(ipv4.formatIp(ipv4.analyze(ipv4.parseIp('10.1.2.3'), 8).broadcast), '10.255.255.255');
    assert.equal(ipv4.parseIp('256.1.1.1'), null);
    assert.equal(ipv4.parseIp('1.2.3'), null);
    for (const difficulty of ['easy', 'medium', 'hard']) {
      for (let i = 0; i < 300; i++) {
        const { ip, prefix } = ipv4.randomTask(difficulty);
        const a = ipv4.analyze(ip, prefix);
        assert.ok(ip >= a.first && ip <= a.last, `zadání musí být host: ${ipv4.formatIp(ip)}/${prefix}`);
      }
    }
    assert.ok(ipv4.matchesNumber('0b1101', 13, 2));
    assert.ok(ipv4.matchesNumber('ff', 255, 16));
    assert.ok(!ipv4.matchesNumber('12abc', 12, 10));
  });

  const questions = builtinTopics.reduce((sum, t) => sum + t.questions.length, 0);
  console.log(`${builtinTopics.length} témat, ${questions} otázek, ${checks} kontrol v pořádku${process.exitCode ? ', ostatní viz výše' : ''}.`);
} finally {
  await server.close();
}
