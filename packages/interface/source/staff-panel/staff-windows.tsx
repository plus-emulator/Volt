import type { StaffPage } from '@volt/world';
import { createMemo, For, Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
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

type PageOf<Kind> = Extract<StaffPage, { readonly kind: Kind }>;

const isOfKind = <Kind extends StaffPage['kind']>(page: StaffPage, kinds: readonly Kind[]): page is PageOf<Kind> =>
  kinds.some((kind) => kind === page.kind);

const nameWindow = (page: StaffPage): string => ('id' in page ? `${page.kind}:${page.id}` : page.kind);

const StaffWindow = (props: StaffPageProps & { readonly name: string }) => {
  const windows = followSource(props.controls.staff.desk, (desk) => desk.windows);
  const page = createMemo(() => windows().find((shown) => nameWindow(shown) === props.name));
  const pageOf =
    <Kind extends StaffPage['kind']>(...kinds: readonly Kind[]) =>
    (): PageOf<Kind> | undefined => {
      const shown = page();
      return shown && isOfKind(shown, kinds) ? shown : undefined;
    };
  return (
    <Switch>
      <Match when={page()?.kind === 'start'}>
        <StartPanel {...props} />
      </Match>
      <Match when={page()?.kind === 'reports'}>
        <ReportBrowser {...props} />
      </Match>
      <Match when={pageOf('report')()}>{(shown) => <ReportHandler id={shown().id} {...props} />}</Match>
      <Match when={pageOf('player')()}>
        {(shown) => <PlayerRecordWindow id={shown().id} record={shown().record} {...props} />}
      </Match>
      <Match when={pageOf('visits')()}>
        {(shown) => <VisitsWindow id={shown().id} visits={shown().visits} {...props} />}
      </Match>
      <Match when={pageOf('room')()}>
        {(shown) => <RoomToolWindow id={shown().id} record={shown().record} {...props} />}
      </Match>
      <Match when={pageOf('playerChat', 'reportChat', 'roomChat')()}>
        {(shown) => <ChatLogWindow page={shown()} {...props} />}
      </Match>
      <Match when={pageOf('message')()}>{(shown) => <MessageWindow id={shown().id} {...props} />}</Match>
      <Match when={pageOf('sanction')()}>{(shown) => <SanctionWindow id={shown().id} {...props} />}</Match>
    </Switch>
  );
};

export const StaffWindows = (props: StaffPageProps) => {
  loadPanelArt('staff');
  const names = followSource(props.controls.staff.desk, (desk) => desk.windows.map(nameWindow).join(' '));
  const nameList = createMemo(() => names().split(' '));
  return <For each={nameList()}>{(name) => <StaffWindow name={name} {...props} />}</For>;
};
