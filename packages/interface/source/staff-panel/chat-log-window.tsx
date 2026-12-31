import type { ChatRecord, ChatRecordLine } from '@volt/world';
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
  readonly chats: readonly ChatRecord[] | undefined;
}

interface ChatRow {
  readonly chat?: ChatRecord;
  readonly line?: ChatRecordLine;
  readonly isStriped: boolean;
}

const CHAT_LOG_RULES: WindowRules = {
  size: [480, 565],
  place: [60, 4],
  margins: [25, 6, 7],
  resize: { width: [150], height: [100] },
};
const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 17;

const listRows = (chats: readonly ChatRecord[]): readonly ChatRow[] =>
  chats.flatMap((chat, index): readonly ChatRow[] => {
    const lines = chat.lines.map((line, position) => ({ line, isStriped: position % 2 === 0 }));
    return index === 0 ? lines : [{ chat, isStriped: false }, { isStriped: false }, ...lines];
  });

const RoomHeader = (props: StaffPageProps & { readonly chat: ChatRecord }) => (
  <div class={styles['room']}>
    <strong>Room: {props.chat.roomName}</strong>
    <Show when={props.chat.roomId > 0}>
      <PushButton onPress={() => props.onEnterRoom(props.chat.roomId)}>View room</PushButton>
      <PushButton onPress={() => openStaffWindow(props.controls.staff, 'room', props.chat.roomId)}>
        Room tool
      </PushButton>
    </Show>
  </div>
);

interface ChatLineProps extends StaffPageProps {
  readonly chatLine: ChatRecordLine;
  readonly isStriped: boolean;
}

const ChatLine = (props: ChatLineProps) => (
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

export const ChatLog = (props: StaffPageProps & { readonly chats: readonly ChatRecord[] | undefined }) => {
  const rows = createMemo(() => listRows(props.chats ?? []));
  return (
    <div class={styles['log']}>
      <Show when={props.chats} fallback={<p class={styles['line']}>Loading...</p>}>
        <Show when={props.chats?.[0]}>{(chat) => <RoomHeader {...props} chat={chat()} />}</Show>
        <VirtualGrid entries={rows()} cellHeight={ROW_HEIGHT}>
          {(row) => (
            <Switch fallback={<span />}>
              <Match when={row().chat}>{(chat) => <RoomHeader {...props} chat={chat()} />}</Match>
              <Match when={row().line}>
                {(line) => <ChatLine {...props} chatLine={line()} isStriped={row().isStriped} />}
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
