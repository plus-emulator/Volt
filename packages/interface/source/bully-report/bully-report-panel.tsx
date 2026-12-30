import type { Player } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PlayerFace } from '../player-face/player-face.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './bully-report.module.css';
import { followSuspects } from './follow-suspects.ts';

interface BullyReportPanelProps {
  readonly controls: SafetyControls;
  readonly player: Player;
  readonly onClose: () => void;
}

const BULLY_REPORT_RULES: WindowRules = { size: [289, 491], margins: [37, 9, 39], dragArea: 'title' };
const ROW_HEIGHT = 51;

export const BullyReportPanel = (props: BullyReportPanelProps) => {
  const [chosenId, setChosenId] = createSignal<number>();
  const suspects = followSuspects(props.controls.chatHistory, () => props.player.details?.id);
  const choose = (accountId: number): void => {
    setChosenId(chosenId() === accountId ? undefined : accountId);
  };
  const send = (): void => {
    const accountId = chosenId();
    if (accountId === undefined) return;
    props.controls.commands.sendBullyReport(accountId);
    props.onClose();
  };
  return (
    <Panel title="Report a bully" frame="illumina" rules={BULLY_REPORT_RULES} onClose={props.onClose}>
      <div class={styles['report']}>
        <h3 class={styles['heading']}>Was someone unkind?</h3>
        <p class={styles['text']}>Choose the player who treated you badly or bullied you.</p>
        <div class={styles['suspects']}>
          <Show when={suspects().length > 0} fallback={<p class={styles['text']}>Nobody has spoken near you yet.</p>}>
            <VirtualGrid entries={suspects()} cellHeight={ROW_HEIGHT}>
              {(suspect) => (
                <button
                  type="button"
                  class={styles['suspect']}
                  aria-pressed={chosenId() === suspect().accountId ? 'true' : 'false'}
                  onClick={() => choose(suspect().accountId)}
                >
                  <span class={styles['face']}>
                    <PlayerFace figure={suspect().figure} />
                  </span>
                  <b class={styles['name']}>{suspect().name}</b>
                  <span class={styles['room']}>{suspect().roomName && `in ${suspect().roomName}`}</span>
                </button>
              )}
            </VirtualGrid>
          </Show>
        </div>
        <div class={styles['submit']}>
          <PushButton isDisabled={chosenId() === undefined} onPress={send}>
            Report this player
          </PushButton>
        </div>
      </div>
    </Panel>
  );
};
