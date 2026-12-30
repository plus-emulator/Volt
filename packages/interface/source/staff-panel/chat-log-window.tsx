import type { ChatRecordLine } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './chat-log-window.module.css';
import type { StaffPageProps } from './staff-page-props.ts';
import { openStaffWindow } from './open-staff-window.ts';

interface ChatLogWindowProps extends StaffPageProps {
  readonly kind: 'playerChat' | 'reportChat' | 'roomChat';
  readonly id: number;
  readonly lines: readonly ChatRecordLine[] | undefined;
}

type ChatRow =
  { readonly kind: 'room'; readonly line: ChatRecordLine } | { readonly kind: 'line'; readonly line: ChatRecordLine };

const CHAT_LOG_RULES: WindowRules = {
  size: [480, 565],
  place: [60, 4],
  margins: [25, 6, 7],
  resize: { width: [150], height: [100] },
};
const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 41;

const listRows = (lines: readonly ChatRecordLine[]): readonly ChatRow[] =>
  lines.flatMap((line, index): ChatRow[] =>
    index === 0 || lines[index - 1]?.roomId !== line.roomId
      ? [
          { kind: 'room', line },
          { kind: 'line', line },
        ]
      : [{ kind: 'line', line }],
  );

export const ChatLogWindow = (props: ChatLogWindowProps) => {
  const rows = createMemo(() => listRows(props.lines ?? []));
  const close = (): void => props.controls.staff.windows.closeWindow(props.kind, props.id);
  return (
    <Panel title="Chatlog" frame="blue" rules={CHAT_LOG_RULES} onClose={close}>
      <div class={styles['log']}>
        <Show when={props.lines} fallback={<p class={styles['line']}>Loading...</p>}>
          <VirtualGrid entries={rows()} cellHeight={ROW_HEIGHT}>
            {(row) => (
              <Show
                when={row().kind === 'room'}
                fallback={
                  <p class={styles['line']} data-highlighted={row().line.isHighlighted ? '' : undefined}>
                    <b>{row().line.time}</b>
                    <button
                      type="button"
                      onClick={() => openStaffWindow(props.controls.staff, 'player', row().line.accountId)}
                    >
                      {row().line.playerName}
                    </button>
                    <span title={row().line.text}>{row().line.text}</span>
                  </p>
                }
              >
                <div class={styles['room']}>
                  <strong>{row().line.roomName}</strong>
                  <PushButton onPress={() => openStaffWindow(props.controls.staff, 'room', row().line.roomId)}>
                    Room tool
                  </PushButton>
                </div>
              </Show>
            )}
          </VirtualGrid>
        </Show>
      </div>
    </Panel>
  );
};
