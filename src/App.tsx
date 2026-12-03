import { useCallback, useState } from 'react';
import { FxLayer } from './components/Fx';
import { Shell } from './components/Shell';
import { gate } from './lib/gate';
import { useHotkeys } from './lib/hooks';
import { learnedTopics } from './lib/srs';
import { NavContext, type View } from './nav';
import { Boss } from './screens/Boss';
import { Editor } from './screens/Editor';
import { Flashcards } from './screens/Flashcards';
import { Games } from './screens/Games';
import { Home } from './screens/Home';
import { Lab } from './screens/Lab';
import { Library } from './screens/Library';
import { Match } from './screens/Match';
import { Mission } from './screens/Mission';
import { Profile } from './screens/Profile';
import { Project } from './screens/Project';
import { Shop } from './screens/Shop';
import { Speedrun } from './screens/Speedrun';
import { Setup } from './screens/Setup';
import { Sprint } from './screens/Sprint';
import { TestDetail, TestQuiz, Tests } from './screens/Tests';
import { TopicDetail } from './screens/TopicDetail';
import { ContentProvider, useContent } from './store/content';
import { GameProvider, useGame } from './store/game';

function Page({ view }: { view: View }) {
  switch (view.name) {
    case 'home':
      return <Home />;
    case 'library':
      return <Library subject={view.subject} />;
    case 'topic':
      return <TopicDetail topicId={view.topicId} />;
    case 'mission':
      return <Mission topicId={view.topicId} skipInfo={view.skipInfo} sprint={view.sprint} />;
    case 'sprint':
      return <Sprint />;
    case 'games':
      return <Games />;
    case 'cards':
      return <Flashcards topicId={view.topicId} />;
    case 'speed':
      return <Speedrun topicId={view.topicId} />;
    case 'match':
      return <Match topicId={view.topicId} />;
    case 'lab':
      return <Lab kind={view.kind} />;
    case 'boss':
      return <Boss topicId={view.topicId} />;
    case 'project':
      return <Project />;
    case 'shop':
      return <Shop />;
    case 'profile':
      return <Profile />;
    case 'editor':
      return <Editor topicId={view.topicId} />;
    case 'test':
      return view.testId ? <TestDetail testId={view.testId} /> : <Tests />;
    case 'testquiz':
      return <TestQuiz testId={view.testId} />;
    case 'setup':
      return <Setup />;
  }
}

function Main() {
  const { update, snapshot, toast, progress } = useGame();
  const { topics, testTopics } = useContent();
  // `serial` zajistí čistou obrazovku i při navigaci na stejné místo.
  const [route, setRoute] = useState<{ view: View; serial: number }>({ view: { name: 'home' }, serial: 0 });
  const go = useCallback(
    (target: View) => {
      const learned = new Set(learnedTopics([...topics, ...testTopics], snapshot()).map((t) => t.id));
      const { view, message } = gate(target, learned);
      if (message) toast('🎓', 'Nejdřív učení', message);
      setRoute((r) => ({ view, serial: r.serial + 1 }));
      document.querySelector('main')?.scrollTo(0, 0);
    },
    [topics, testTopics, snapshot, toast],
  );

  useHotkeys({ m: () => update((p) => ({ ...p, muted: !p.muted })) });

  // První spuštění: nejdřív si člověk vybere knížky a projekt.
  if (!progress.setup) return <Setup first />;

  return (
    <NavContext.Provider value={go}>
      <Shell view={route.view}>
        <Page key={route.serial} view={route.view} />
      </Shell>
      <FxLayer />
    </NavContext.Provider>
  );
}

export default function App() {
  return (
    <GameProvider>
      <ContentProvider>
        <Main />
      </ContentProvider>
    </GameProvider>
  );
}
