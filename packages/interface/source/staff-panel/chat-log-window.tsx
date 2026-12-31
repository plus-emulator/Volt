import type { ChatRecord, ChatRecordLine } from '@volt/world';
import { createMemo, Match, Show, Switch } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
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
const LIKELY_ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 20;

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

const nameSpeaker = ({ accountId, playerName }: ChatRecordLine): string => {
  if (accountId > 0) return playerName;
  return accountId === 0 ? 'Bot / pet' : '-';
};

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
      {nameSpeaker(props.chatLine)}
    </button>
    <span>{props.chatLine.text}</span>
  </p>
);

export const ChatLog = (props: StaffPageProps & { readonly chats: readonly ChatRecord[] | undefined }) => {
  const rows = createMemo(() => listRows(props.chats ?? []));
  return (
    <div class={styles['log']}>
      <Show when={props.chats} fallback={<p class={styles['line']}>Loading...</p>}>
        <Show when={props.chats?.[0]}>{(chat) => <RoomHeader {...props} chat={chat()} />}</Show>
        <VirtualList count={rows().length} firstPosition={0} likelyRowHeight={LIKELY_ROW_HEIGHT} isLastRowOwn={false}>
          {(position) => (
            <Switch fallback={<div class={styles['gap']} />}>
              <Match when={rows()[position]?.chat}>{(chat) => <RoomHeader {...props} chat={chat()} />}</Match>
              <Match when={rows()[position]?.line}>
                {(line) => <ChatLine {...props} chatLine={line()} isStriped={rows()[position]?.isStriped ?? false} />}
              </Match>
            </Switch>
          )}
        </VirtualList>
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
