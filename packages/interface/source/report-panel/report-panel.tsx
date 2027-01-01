import { findPlayerAvatar, type ReportSubject } from '@volt/world';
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
  const draft = createDraftReport(props.controls, () => props.subject);
  const isSilent = untrack(() => draft.firstPage() === 'chat' && draft.evidence.lines().length === 0);
  const reportedId = () => (props.subject.kind === 'player' ? props.subject.accountId : undefined);
  const figure = () => {
    if (props.subject.kind !== 'photo') return draft.evidence.lines()[0]?.figure;
    return findPlayerAvatar(props.controls.room.avatars, props.subject.accountId)?.figure;
  };
  const goBack = (): void => {
    if (reportedId() === undefined) reportWindow.close();
    else draft.setPage('players');
  };
  const leave = (): void => {
    reportWindow.close();
    props.controls.openPanel('safety');
  };
  if (isSilent) {
    const problem = props.subject.kind === 'friend' ? 'help.cfh.error.nochathistory' : 'help.cfh.error.no_user_data';
    return <PlainAlert text={readText(problem)} onClose={reportWindow.close} />;
  }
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
          <ReportSteps subject={props.subject} controls={props.controls} draft={draft} onLeave={goBack} />
        </Show>
      </div>
    </Panel>
  );
};
