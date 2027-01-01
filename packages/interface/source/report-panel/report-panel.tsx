import type { ReportSubject } from '@volt/world';
import { Show, untrack } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createDraftReport } from './create-draft-report.ts';
import { PlayerPicker } from './player-picker.tsx';
import styles from './report-panel.module.css';
import { ReportSteps } from './report-steps.tsx';
import { SubjectBand } from './subject-band.tsx';

interface ReportPanelProps {
  readonly subject: ReportSubject;
  readonly controls: Pick<HotelControls, 'friends' | 'openPanel' | 'player' | 'room' | 'safety'>;
}

const REPORT_RULES: WindowRules = { size: [448, 522], place: 'center', margins: [33, 1, 3], dragArea: 'none' };

export const ReportPanel = (props: ReportPanelProps) => {
  const readText = useWindowTexts();
  const { chatHistory, reportWindow } = props.controls.safety;
  const draft = createDraftReport(chatHistory, () => props.subject);
  const isSilent = untrack(() => props.subject.kind === 'player' && draft.evidence.speeches().length === 0);
  const reportedId = () => (props.subject.kind === 'player' ? props.subject.accountId : undefined);
  const figure = () => {
    if (props.subject.kind !== 'friend') return draft.evidence.speeches()[0]?.speaker.figure;
    return props.controls.friends.friends.friendsById.get(props.subject.accountId)?.figure;
  };
  const leave = (): void => {
    reportWindow.close();
    props.controls.openPanel('safety');
  };
  if (isSilent) return <PlainAlert text={readText('help.cfh.error.no_user_data')} onClose={reportWindow.close} />;
  return (
    <Panel title={readText('help.button.cfh')} rules={REPORT_RULES} onClose={reportWindow.close}>
      <div class={styles['report']}>
        <Show
          when={draft.page() !== 'players'}
          fallback={
            <PlayerPicker
              chatHistory={chatHistory}
              player={props.controls.player}
              chosenId={reportedId()}
              onBack={leave}
              onPick={reportWindow.open}
            />
          }
        >
          <SubjectBand
            subject={props.subject}
            figure={figure()}
            onChange={reportedId() === undefined ? undefined : () => draft.setPage('players')}
          />
          <ReportSteps subject={props.subject} controls={props.controls} draft={draft} />
        </Show>
      </div>
    </Panel>
  );
};
