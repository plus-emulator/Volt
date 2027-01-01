import type { ChatRecord, ChatRecordLine, PartyRole, StaffAnswer } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import styles from './chat-log-window.module.css';
import type { StaffWindowProps } from './staff-window-props.ts';
import staffStyles from './staff-windows.module.css';
import { openStaffWindow } from './open-staff-window.ts';

type ChatAnswer = Extract<StaffAnswer, { readonly subject: string }>;

interface ChatLogWindowProps extends StaffWindowProps {
  readonly kind: 'playerChat' | 'reportChat' | 'roomChat';
  readonly id: number;
  readonly log: ChatAnswer | undefined;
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
  chats.flatMap((chat): readonly ChatRow[] => [
    { chat, isStriped: false },
    ...chat.lines.map((line, position) => ({ line, isStriped: position % 2 === 0 })),
  ]);

const findRowBeforeHighlighted = (rows: readonly ChatRow[]): number =>
  Math.max(0, rows.findIndex(({ line }) => line?.isHighlighted) - 1);

const RoomHeader = (props: StaffWindowProps & { readonly chat: ChatRecord }) => (
  <div class={styles['room']}>
    <strong>{props.chat.roomName ? `Room: ${props.chat.roomName}` : `Room #${props.chat.roomId}`}</strong>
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

interface ChatLineProps extends StaffWindowProps {
  readonly chatLine: ChatRecordLine;
  readonly isStriped: boolean;
  readonly partyRole: PartyRole | undefined;
}

const ChatLine = (props: ChatLineProps) => (
  <p class={styles['line']} data-party={props.partyRole} data-striped={props.isStriped ? '' : undefined}>
    <b>{props.chatLine.time}</b>
    <button
      class={staffStyles['name']}
      type="button"
      disabled={props.chatLine.accountId <= 0}
      onClick={() => openStaffWindow(props.controls.staff, 'player', props.chatLine.accountId)}
    >
      {nameSpeaker(props.chatLine)}
    </button>
    <span>{props.chatLine.text}</span>
  </p>
);

export const ChatLog = (props: StaffWindowProps & { readonly log: ChatAnswer | undefined }) => {
  const rows = createMemo(() => listRows(props.log?.chats ?? []));
  return (
    <div class={styles['log']}>
      <Show when={props.log} fallback={<p class={styles['line']}>Loading...</p>}>
        {(log) => (
          <VirtualList
            count={rows().length}
            firstPosition={findRowBeforeHighlighted(rows())}
            likelyRowHeight={LIKELY_ROW_HEIGHT}
            isLastRowOwn={false}
          >
            {(position) => (
              <>
                <Show when={rows()[position]?.chat}>{(chat) => <RoomHeader {...props} chat={chat()} />}</Show>
                <Show when={rows()[position]?.line}>
                  {(line) => (
                    <ChatLine
                      {...props}
                      chatLine={line()}
                      isStriped={rows()[position]?.isStriped ?? false}
                      partyRole={log().partyRoles.get(line().accountId)}
                    />
                  )}
                </Show>
              </>
            )}
          </VirtualList>
        )}
      </Show>
    </div>
  );
};

const nameLog = ({ id, kind, subject }: ChatAnswer): string => {
  if (kind === 'reportChat') return `Call For Help Evidence #${id}`;
  return `${kind === 'roomChat' ? 'Room' : 'User'} Chatlog: ${subject}`;
};

export const ChatLogWindow = (props: ChatLogWindowProps) => (
  <Panel
    title={props.log ? nameLog(props.log) : 'Chatlog'}
    frame="blue"
    rules={CHAT_LOG_RULES}
    onClose={() => props.controls.staff.windows.closeWindow(props.kind, props.id)}
  >
    <ChatLog {...props} />
  </Panel>
);
