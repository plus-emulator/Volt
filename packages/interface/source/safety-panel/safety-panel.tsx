import type { Player } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { BullyReportPanel } from '../bully-report/bully-report-panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { QuizPage } from '../quiz-page/quiz-page.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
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

const listTabs = (readText: TextReader): readonly SelectOption<SafetyTab>[] => [
  { value: 'chat', title: readText('tooltip.chathistory') },
  { value: 'report', title: readText('report.status.title') },
  { value: 'blocked', title: 'Blocked players' },
  { value: 'quiz', title: 'Quiz' },
];

const HELP_RULES: WindowRules = { size: [448, 522], place: 'center', margins: [33, 1, 3], dragArea: 'none' };
const REPORT_RULES: WindowRules = { place: 'center', margins: [33, 1, 5] };

export const SafetyPanel = (props: SafetyPanelProps) => {
  const readText = useWindowTexts();
  const [tab, setTab] = createSignal<SafetyTab>();
  loadPanelArt('help');
  return (
    <Show
      when={tab() !== 'bully'}
      fallback={<BullyReportPanel controls={props.controls} player={props.player} onClose={props.onClose} />}
    >
      <Panel
        title={readText('help.button.cfh')}
        rules={tab() === 'report' ? REPORT_RULES : HELP_RULES}
        onClose={props.onClose}
      >
        <Show
          when={tab()}
          fallback={
            <HelpStart faqUrl={props.controls.faqUrl} onChoose={setTab} onOpenLicenses={props.onOpenLicenses} />
          }
        >
          {(chosen) => (
            <div class={styles['safety']}>
              <PushButton onPress={() => setTab(undefined)}>‹ {readText('help.main.frame.title')}</PushButton>
              <TabBar tabs={listTabs(readText)} chosen={chosen()} onChoose={setTab} />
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
    </Show>
  );
};
