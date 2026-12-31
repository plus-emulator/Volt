import type { ChatRecordLine } from '@volt/world';
import { createMemo, Match, Show, Switch } from 'solid-js';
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

interface ChatRow {
  readonly kind: 'room' | 'gap' | 'line';
  readonly line: ChatRecordLine;
  readonly isStriped: boolean;
}

const CHAT_LOG_RULES: WindowRules = {
  size: [480, 565],
  place: [60, 4],
  margins: [25, 6, 7],
  resize: { width: [150], height: [100] },
};
const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 17;

const listRows = (lines: readonly ChatRecordLine[]): readonly ChatRow[] => {
  let contextStart = 0;
  return lines.flatMap((line, index): ChatRow[] => {
    const row: ChatRow = { kind: 'line', line, isStriped: (index - contextStart) % 2 === 0 };
    if (index === 0 || lines[index - 1]?.roomId === line.roomId) return [row];
    contextStart = index;
    return [
      { kind: 'room', line, isStriped: false },
      { kind: 'gap', line, isStriped: false },
      { ...row, isStriped: true },
    ];
  });
};

interface ChatPartProps extends StaffPageProps {
  readonly chatLine: ChatRecordLine;
}

const RoomHeader = (props: ChatPartProps) => (
  <div class={styles['room']}>
    <strong>Room: {props.chatLine.roomName}</strong>
    <PushButton onPress={() => props.onEnterRoom(props.chatLine.roomId)}>View room</PushButton>
    <PushButton onPress={() => openStaffWindow(props.controls.staff, 'room', props.chatLine.roomId)}>
      Room tool
    </PushButton>
  </div>
);

const ChatLine = (props: ChatPartProps & { readonly isStriped: boolean }) => (
  <p
    class={styles['line']}
    data-highlighted={props.chatLine.isHighlighted ? '' : undefined}
    data-striped={props.isStriped ? '' : undefined}
  >
    <b>{props.chatLine.time}</b>
    <button
      type="button"
      disabled={props.chatLine.accountId <= 0}
      onClick={() => openStaffWindow(props.controls.staff, 'player', props.chatLine.accountId)}
    >
      {props.chatLine.playerName}
    </button>
    <span title={props.chatLine.text}>{props.chatLine.text}</span>
  </p>
);

export const ChatLog = (props: StaffPageProps & { readonly lines: readonly ChatRecordLine[] | undefined }) => {
  const rows = createMemo(() => listRows(props.lines ?? []));
  return (
    <div class={styles['log']}>
      <Show when={props.lines} fallback={<p class={styles['line']}>Loading...</p>}>
        <Show when={props.lines?.[0]}>{(line) => <RoomHeader {...props} chatLine={line()} />}</Show>
        <VirtualGrid entries={rows()} cellHeight={ROW_HEIGHT}>
          {(row) => (
            <Switch>
              <Match when={row().kind === 'room'}>
                <RoomHeader {...props} chatLine={row().line} />
              </Match>
              <Match when={row().kind === 'line'}>
                <ChatLine {...props} chatLine={row().line} isStriped={row().isStriped} />
              </Match>
            </Switch>
          )}
        </VirtualGrid>
      </Show>
    </div>
  );
};

export const ChatLogWindow = (props: ChatLogWindowProps) => (
  <Panel
    title="Chatlog"
    frame="blue"
    rules={CHAT_LOG_RULES}
    onClose={() => props.controls.staff.windows.closeWindow(props.kind, props.id)}
  >
    <ChatLog {...props} />
  </Panel>
);
