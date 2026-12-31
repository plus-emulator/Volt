import type { Player, ReportSubject } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { BullyReportPanel } from '../bully-report/bully-report-panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PlayerPicker } from '../report-panel/player-picker.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { HelpPages } from './help-pages.tsx';
import { HelpStart, type HelpWindow } from './help-start.tsx';
import type { SafetyTab } from './safety-tab.ts';

interface SafetyPanelProps {
  readonly controls: SafetyControls;
  readonly player: Player;
  readonly onOpen: (name: HelpWindow) => void;
  readonly onClose: () => void;
}

const HELP_RULES: WindowRules = { size: [448, 522], place: 'center', margins: [33, 1, 3], dragArea: 'none' };
const REPORT_RULES: WindowRules = { place: 'center', margins: [33, 1, 5] };

export const SafetyPanel = (props: SafetyPanelProps) => {
  const readText = useWindowTexts();
  const [tab, setTab] = createSignal<SafetyTab>();
  const report = (subject: ReportSubject): void => {
    props.onClose();
    props.controls.reports.start(subject);
  };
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
        <Switch
          fallback={
            <HelpStart
              chatHistory={props.controls.chatHistory}
              player={props.player}
              faqUrl={props.controls.faqUrl}
              onChoose={setTab}
              onOpen={props.onOpen}
            />
          }
        >
          <Match when={tab() === 'player'}>
            <PlayerPicker
              chatHistory={props.controls.chatHistory}
              player={props.player}
              chosenId={undefined}
              onBack={() => setTab(undefined)}
              onPick={report}
            />
          </Match>
          <Match when={tab()}>
            {(chosen) => (
              <HelpPages controls={props.controls} player={props.player} chosen={chosen()} onChoose={setTab} />
            )}
          </Match>
        </Switch>
      </Panel>
    </Show>
  );
};
