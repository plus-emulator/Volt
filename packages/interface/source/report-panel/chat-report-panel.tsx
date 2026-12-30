import type { Report, ReportSubject } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './chat-report-panel.module.css';
import { ReportLines } from './report-lines.tsx';

interface ChatReportPanelProps {
  readonly subject: Extract<ReportSubject, { readonly kind: 'player' }>;
  readonly draft: Pick<Report, 'topicId' | 'text'>;
  readonly controls: Pick<SafetyControls, 'chatHistory' | 'commands' | 'reports'>;
}

const CHAT_REPORT_RULES: WindowRules = { size: [380, 491], margins: [37, 10, 9], dragArea: 'title' };

export const ChatReportPanel = (props: ChatReportPanelProps) => {
  const text = useWindowTexts();
  const { chatHistory, commands, reports } = props.controls;
  const evidence = createMemo(() => chatHistory.listSpeechesOf(props.subject.accountId));
  const roomNames = new Map(chatHistory.roomEntries.map(({ roomId, name }) => [roomId, name]));
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(
    () => new Set(props.subject.speechId === undefined ? [] : [props.subject.speechId]),
  );
  const [isMissing, setIsMissing] = createSignal(false);
  const send = (): void => {
    const chosen = evidence().filter(({ id }) => chosenIds().has(id));
    if (chosen.length === 0) {
      setIsMissing(true);
      return;
    }
    commands.sendReport({ subject: props.subject, ...props.draft, evidence: chosen.map((line) => line.text) });
  };
  return (
    <>
      <Panel
        title={text('help.emergency.main.title')}
        frame="illumina"
        rules={CHAT_REPORT_RULES}
        onClose={reports.close}
      >
        <div class={styles['report']}>
          <h3 class={styles['heading']}>{text('help.emergency.chat_report.subtitle')}</h3>
          <p class={styles['text']}>{text('help.emergency.chat_report.description')}</p>
          <div class={styles['rooms']}>
            <ReportLines
              lines={evidence()}
              roomNames={roomNames}
              chosenIds={chosenIds()}
              onToggle={(id) => setChosenIds(chosenIds().symmetricDifference(new Set([id])))}
            />
          </div>
          <div class={styles['submit']}>
            <PushButton onPress={send}>{text('help.emergency.chat_report.submit.button')}</PushButton>
          </div>
        </div>
      </Panel>
      <Show when={isMissing()}>
        <PlainAlert text={text('help.cfh.error.chatmissing')} onClose={() => setIsMissing(false)} />
      </Show>
    </>
  );
};
