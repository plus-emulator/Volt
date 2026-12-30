import type { StaffPage } from '@volt/world';
import { type Accessor, Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { ChatRecord } from './chat-record.tsx';
import { PastVisits } from './past-visits.tsx';
import { PlayerPage } from './player-page.tsx';
import { ReportPage } from './report-page.tsx';
import { ReportQueue } from './report-queue.tsx';
import { RoomPage } from './room-page.tsx';
import type { StaffPageProps } from './staff-page-props.ts';
import styles from './staff-panel.module.css';

interface StaffPanelProps extends StaffPageProps {
  readonly page: StaffPage;
}

const CHAT_RULES: WindowRules = { size: [480, 565], resize: { width: [150], height: [100] } };

const PAGE_RULES: Readonly<Record<StaffPage['kind'], WindowRules>> = {
  reports: { size: [585, 273], place: 'center' },
  report: { size: [750, 650], resize: { height: [390] } },
  player: { size: [292, 225] },
  visits: { size: [292, 224], resize: { width: [150], height: [100] } },
  room: { size: [240, 437] },
  playerChat: CHAT_RULES,
  reportChat: CHAT_RULES,
  roomChat: CHAT_RULES,
};

type PageOf<Kind> = Extract<StaffPage, { readonly kind: Kind }>;

const isOfKind = <Kind extends StaffPage['kind']>(page: StaffPage, kind: Kind): page is PageOf<Kind> =>
  page.kind === kind;

export const StaffPanel = (props: StaffPanelProps) => {
  loadPanelArt('staff');
  const { commands, desk } = props.controls.staff;
  const hasEarlierPage = followSource(desk, (source) => source.hasEarlierPage);
  const visit = followSource(props.controls.room, (room) => room.visit);
  const pageOf =
    <Kind extends StaffPage['kind']>(kind: Kind): Accessor<PageOf<Kind> | undefined> =>
    () =>
      isOfKind(props.page, kind) ? props.page : undefined;
  const chatPage = () => pageOf('playerChat')() ?? pageOf('reportChat')() ?? pageOf('roomChat')();
  return (
    <Panel title="Staff" frame="blue" rules={PAGE_RULES[props.page.kind]} onClose={desk.close}>
      <div class={styles['staff']}>
        <div class={styles['buttons']}>
          <PushButton isDisabled={!hasEarlierPage()} onPress={desk.goBack}>
            Back
          </PushButton>
          <PushButton isPressed={props.page.kind === 'reports'} onPress={() => desk.open({ kind: 'reports' })}>
            <ArtIcon name="staff-reports" title="" />
            Reports
          </PushButton>
          <Show when={visit().phase === 'inside'}>
            <PushButton onPress={() => commands.inspectRoom(visit().roomId)}>
              <ArtIcon name="staff-room" title="" />
              This room
            </PushButton>
          </Show>
        </div>
        <Switch>
          <Match when={props.page.kind === 'reports'}>
            <ReportQueue {...props} />
          </Match>
          <Match when={pageOf('report')()}>{(page) => <ReportPage id={page().id} {...props} />}</Match>
          <Match when={pageOf('player')()}>
            {(page) => <PlayerPage id={page().id} record={page().record} {...props} />}
          </Match>
          <Match when={pageOf('visits')()}>{(page) => <PastVisits visits={page().visits} {...props} />}</Match>
          <Match when={pageOf('room')()}>
            {(page) => <RoomPage id={page().id} record={page().record} {...props} />}
          </Match>
          <Match when={chatPage()}>{(page) => <ChatRecord lines={page().lines} {...props} />}</Match>
        </Switch>
      </div>
    </Panel>
  );
};
