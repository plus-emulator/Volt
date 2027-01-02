import { For, Match, Switch } from 'solid-js';
import { PanelCall } from '../panel/panel-call.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { StaffWindow } from '../staff-controls.ts';
import { followStaffAnswer } from './follow-staff-answer.ts';
import { ClassesWindow } from './classes-window.tsx';
import { ChatLogWindow } from './chat-log-window.tsx';
import { ReportBrowser } from './report-browser.tsx';
import { ReportHandler } from './report-handler.tsx';
import { MessageWindow } from './message-window.tsx';
import { RoomToolWindow } from './room-tool-window.tsx';
import { SanctionWindow } from './sanction-window.tsx';
import type { StaffWindowProps } from './staff-window-props.ts';
import styles from './staff-windows.module.css';
import { StartPanel } from './start-panel.tsx';
import { PlayerRecordWindow } from './player-record-window.tsx';
import { VisitsWindow } from './visits-window.tsx';

const findId = (window: StaffWindow): number => ('id' in window ? window.id : 0);

const nameWindow = (window: StaffWindow): string => `${window.kind}:${findId(window)}`;

const findChatKind = ({ kind }: StaffWindow) =>
  kind === 'playerChat' || kind === 'reportChat' || kind === 'roomChat' ? kind : undefined;

const StaffWindowView = (props: StaffWindowProps & { readonly window: StaffWindow }) => {
  const id = (): number => findId(props.window);
  const answer = followStaffAnswer(props.controls.staff.desk, props.window.kind, id());
  return (
    <Switch>
      <Match when={props.window.kind === 'start'}>
        <StartPanel {...props} />
      </Match>
      <Match when={props.window.kind === 'reports'}>
        <ReportBrowser {...props} />
      </Match>
      <Match when={props.window.kind === 'classes'}>
        <ClassesWindow players={answer.classifiedPlayers()} {...props} />
      </Match>
      <Match when={props.window.kind === 'report'}>
        <ReportHandler id={id()} {...props} />
      </Match>
      <Match when={props.window.kind === 'player'}>
        <PlayerRecordWindow id={id()} record={answer.playerRecord()} {...props} />
      </Match>
      <Match when={props.window.kind === 'visits'}>
        <VisitsWindow id={id()} visited={answer.pastVisits()} {...props} />
      </Match>
      <Match when={props.window.kind === 'room'}>
        <RoomToolWindow id={id()} record={answer.roomRecord()} {...props} />
      </Match>
      <Match when={findChatKind(props.window)}>
        {(kind) => <ChatLogWindow kind={kind()} id={id()} log={answer.chatLog()} {...props} />}
      </Match>
      <Match when={props.window.kind === 'message'}>
        <MessageWindow id={id()} {...props} />
      </Match>
      <Match when={props.window.kind === 'sanction'}>
        <SanctionWindow id={id()} {...props} />
      </Match>
    </Switch>
  );
};

export const StaffWindows = (props: StaffWindowProps) => {
  loadPanelArt('staff', 'plain-buttons');
  return (
    <div class={styles['desk']}>
      <For each={props.controls.staff.windows.shown()} keyed={nameWindow}>
        {(window) => (
          <PanelCall value={() => window().callCount}>
            <StaffWindowView window={window()} {...props} />
          </PanelCall>
        )}
      </For>
    </div>
  );
};
