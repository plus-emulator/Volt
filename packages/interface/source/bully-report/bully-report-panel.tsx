import type { Player } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bully-report.module.css';
import { followSuspects } from './follow-suspects.ts';
import { SuspectList } from './suspect-list.tsx';

interface BullyReportPanelProps {
  readonly controls: SafetyControls;
  readonly player: Player;
  readonly onClose: () => void;
}

const BULLY_REPORT_RULES: WindowRules = { size: [289, 491], place: 'center', margins: [40, 12, 9], dragArea: 'title' };

export const BullyReportPanel = (props: BullyReportPanelProps) => {
  const text = useWindowTexts();
  const [chosenId, setChosenId] = createSignal<number>();
  const suspects = followSuspects(props.controls.chatHistory, () => props.player.details?.id);
  const choose = (accountId: number): void => {
    setChosenId(chosenId() === accountId ? undefined : accountId);
  };
  const [isMissing, setIsMissing] = createSignal(false);
  const send = (): void => {
    const suspect = suspects().find(({ accountId }) => accountId === chosenId());
    if (!suspect) {
      setIsMissing(true);
      return;
    }
    props.controls.commands.sendBullyReport(suspect.accountId, suspect.roomId);
    props.onClose();
  };
  return (
    <>
      <Panel title={text('help.bully.title')} frame="illumina" rules={BULLY_REPORT_RULES} onClose={props.onClose}>
        <div class={styles['report']}>
          <h3 class={styles['heading']}>{text('help.bully.subtitle')}</h3>
          <p class={styles['text']}>{text('help.bully.description')}</p>
          <div class={styles['suspects']}>
            <SuspectList look="sunk" suspects={suspects()} chosenId={chosenId()} onChoose={choose} />
          </div>
          <div class={styles['submit']}>
            <LookButton look="etched" onPress={send}>
              {text('help.bully.submit')}
            </LookButton>
          </div>
        </div>
      </Panel>
      <Show when={isMissing()}>
        <PlainAlert text={text('guide.bully.request.usermissing')} onClose={() => setIsMissing(false)} />
      </Show>
    </>
  );
};
