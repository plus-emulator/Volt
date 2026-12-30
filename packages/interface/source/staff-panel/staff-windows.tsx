import { createMemo, For, Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { StaffWindow } from '../staff-controls.ts';
import { followStaffAnswer } from './follow-staff-answer.ts';
import { ChatLogWindow } from './chat-log-window.tsx';
import { ReportBrowser } from './report-browser.tsx';
import { ReportHandler } from './report-handler.tsx';
import { MessageWindow } from './message-window.tsx';
import { RoomToolWindow } from './room-tool-window.tsx';
import { SanctionWindow } from './sanction-window.tsx';
import type { StaffPageProps } from './staff-page-props.ts';
import { StartPanel } from './start-panel.tsx';
import { PlayerRecordWindow } from './player-record-window.tsx';
import { VisitsWindow } from './visits-window.tsx';

const findChatKind = ({ kind }: StaffWindow) =>
  kind === 'playerChat' || kind === 'reportChat' || kind === 'roomChat' ? kind : undefined;

const StaffWindowView = (props: StaffPageProps & { readonly window: StaffWindow }) => {
  const id = (): number => ('id' in props.window ? props.window.id : 0);
  const answer = followStaffAnswer(props.controls.staff.desk, props.window.kind, id());
  return (
    <Switch>
      <Match when={props.window.kind === 'start'}>
        <StartPanel {...props} />
      </Match>
      <Match when={props.window.kind === 'reports'}>
        <ReportBrowser {...props} />
      </Match>
      <Match when={props.window.kind === 'report'}>
        <ReportHandler id={id()} {...props} />
      </Match>
      <Match when={props.window.kind === 'player'}>
        <PlayerRecordWindow id={id()} record={answer.playerRecord()} {...props} />
      </Match>
      <Match when={props.window.kind === 'visits'}>
        <VisitsWindow id={id()} visits={answer.visits()} {...props} />
      </Match>
      <Match when={props.window.kind === 'room'}>
        <RoomToolWindow id={id()} record={answer.roomRecord()} {...props} />
      </Match>
      <Match when={findChatKind(props.window)}>
        {(kind) => <ChatLogWindow kind={kind()} id={id()} lines={answer.lines()} {...props} />}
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

export const StaffWindows = (props: StaffPageProps) => {
  loadPanelArt('staff');
  const reportsById = followSource(props.controls.staff.desk, (desk) => desk.reportsById);
  const shown = createMemo(() =>
    props.controls.staff.windows.shown().filter((window) => window.kind !== 'report' || reportsById().has(window.id)),
  );
  return <For each={shown()}>{(window) => <StaffWindowView window={window} {...props} />}</For>;
};
