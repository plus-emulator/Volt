import type { Player } from '@volt/world';
import { createSignal, Match, Switch } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import { QuizPage } from '../quiz-page/quiz-page.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { BlockedPlayers } from './blocked-players.tsx';
import { OwnReport } from './own-report.tsx';
import { PastChat } from './past-chat.tsx';
import styles from './safety-panel.module.css';

interface SafetyPanelProps {
  readonly controls: SafetyControls;
  readonly player: Player;
  readonly onClose: () => void;
}

type Tab = 'chat' | 'report' | 'blocked' | 'quiz';

const TABS: readonly SelectOption<Tab>[] = [
  { value: 'chat', title: 'Chat history' },
  { value: 'report', title: 'My reports' },
  { value: 'blocked', title: 'Blocked players' },
  { value: 'quiz', title: 'Quiz' },
];

export const SafetyPanel = (props: SafetyPanelProps) => {
  const [tab, setTab] = createSignal<Tab>('chat');
  return (
    <Panel title="Help" onClose={props.onClose}>
      <div class={styles['safety']}>
        <strong class={styles['title']}>How can we help you?</strong>
        <TabBar tabs={TABS} chosen={tab()} onChoose={setTab} />
        <div class={styles['page']}>
          <Switch>
            <Match when={tab() === 'chat'}>
              <PastChat controls={props.controls} player={props.player} />
            </Match>
            <Match when={tab() === 'report'}>
              <OwnReport controls={props.controls} />
            </Match>
            <Match when={tab() === 'blocked'}>
              <BlockedPlayers controls={props.controls} />
            </Match>
            <Match when={tab() === 'quiz'}>
              <QuizPage controls={props.controls} />
            </Match>
          </Switch>
        </div>
      </div>
    </Panel>
  );
};
