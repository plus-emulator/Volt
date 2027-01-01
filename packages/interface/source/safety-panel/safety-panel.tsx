import type { ReportSubject } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { BullyReportPanel } from '../bully-report/bully-report-panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PlayerPicker } from '../report-panel/player-picker.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { HelpPages } from './help-pages.tsx';
import { HelpStart, type HelpWindow } from './help-start.tsx';
import type { SafetyPage } from './safety-tab.ts';

interface SafetyPanelProps {
  readonly controls: Pick<HotelControls, 'contributions' | 'player' | 'safety'>;
  readonly onOpen: (name: HelpWindow) => void;
  readonly onClose: () => void;
}

const HELP_RULES: WindowRules = { size: [448, 522], place: 'center', margins: [33, 1, 3], dragArea: 'none' };

export const SafetyPanel = (props: SafetyPanelProps) => {
  const readText = useWindowTexts();
  const [page, setPage] = createSignal<SafetyPage>();
  const tab = () => {
    const shown = page();
    return shown === 'bully' || shown === 'player' ? undefined : shown;
  };
  const report = (subject: ReportSubject): void => {
    props.onClose();
    props.controls.safety.reportWindow.open(subject);
  };
  loadPanelArt('help');
  return (
    <Show
      when={page() !== 'bully'}
      fallback={
        <BullyReportPanel controls={props.controls.safety} player={props.controls.player} onClose={props.onClose} />
      }
    >
      <Panel title={readText('help.button.cfh')} rules={HELP_RULES} onClose={props.onClose}>
        <Switch
          fallback={
            <HelpStart
              chatHistory={props.controls.safety.chatHistory}
              player={props.controls.player}
              faqUrl={props.controls.safety.faqUrl}
              onChoose={setPage}
              onOpen={props.onOpen}
            />
          }
        >
          <Match when={page() === 'player'}>
            <PlayerPicker
              chatHistory={props.controls.safety.chatHistory}
              player={props.controls.player}
              chosenId={undefined}
              onBack={() => setPage(undefined)}
              onPick={report}
            />
          </Match>
          <Match when={tab()}>
            {(chosen) => <HelpPages controls={props.controls} chosen={chosen()} onChoose={setPage} />}
          </Match>
        </Switch>
      </Panel>
    </Show>
  );
};
