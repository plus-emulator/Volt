import type { Player } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { QuizPage } from '../quiz-page/quiz-page.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { BlockedPlayers } from './blocked-players.tsx';
import { HelpStart } from './help-start.tsx';
import { OwnReport } from './own-report.tsx';
import { PastChat } from './past-chat.tsx';
import styles from './safety-panel.module.css';
import type { SafetyTab } from './safety-tab.ts';

interface SafetyPanelProps {
  readonly controls: SafetyControls;
  readonly player: Player;
  readonly onOpenLicenses: () => void;
  readonly onClose: () => void;
}

const TABS: readonly SelectOption<SafetyTab>[] = [
  { value: 'chat', title: 'Chat history' },
  { value: 'report', title: 'My reports' },
  { value: 'blocked', title: 'Blocked players' },
  { value: 'quiz', title: 'Quiz' },
];

export const SafetyPanel = (props: SafetyPanelProps) => {
  const [tab, setTab] = createSignal<SafetyTab>();
  loadPanelArt('help');
  return (
    <Panel
      title="Help"
      frame={tab() === 'report' ? undefined : 'modal'}
      rules={{ place: 'center', dragArea: tab() === 'report' ? 'title' : 'none' }}
      onClose={props.onClose}
    >
      <Show when={tab()} fallback={<HelpStart onChoose={setTab} onOpenLicenses={props.onOpenLicenses} />}>
        {(chosen) => (
          <div class={styles['safety']}>
            <PushButton onPress={() => setTab(undefined)}>‹ How can we help you?</PushButton>
            <TabBar tabs={TABS} chosen={chosen()} onChoose={setTab} />
            <div class={styles['page']}>
              <Switch>
                <Match when={chosen() === 'chat'}>
                  <PastChat controls={props.controls} player={props.player} />
                </Match>
                <Match when={chosen() === 'report'}>
                  <OwnReport controls={props.controls} />
                </Match>
                <Match when={chosen() === 'blocked'}>
                  <BlockedPlayers controls={props.controls} />
                </Match>
                <Match when={chosen() === 'quiz'}>
                  <QuizPage controls={props.controls} />
                </Match>
              </Switch>
            </div>
          </div>
        )}
      </Show>
    </Panel>
  );
};
