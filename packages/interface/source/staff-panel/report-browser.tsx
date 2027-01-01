import type { StaffReport } from '@volt/world';
import { createMemo, createSignal, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createClock } from '../create-clock.ts';
import { describeTopic } from '../describe-topic.ts';
import { followSource } from '../follow-source.ts';
import { IS_TOUCH } from '../is-phone.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { splitSeconds } from '../write-duration.ts';
import styles from './report-browser.module.css';
import type { StaffWindowProps } from './staff-window-props.ts';

type ReportTab = 'open' | 'mine' | 'picked';

const REPORT_BROWSER_RULES: WindowRules = { size: [585, 273], place: 'center', margins: [25, 6, 7] };
const ROW_HEIGHT = IS_TOUCH ? 44 : 24;
const HOURS_PER_DAY = 24;
const LONGEST_PAIRED_UNIT = 2;
const TABS: readonly { readonly value: ReportTab; readonly title: string }[] = [
  { value: 'open', title: 'Open Issues' },
  { value: 'mine', title: 'My issues' },
  { value: 'picked', title: 'Picked Issues' },
];

const REPORT_SOURCES: ReadonlyMap<number, string> = new Map([
  [1, 'Normal'],
  [2, 'Normal'],
  [3, 'Automatic'],
  [4, 'Automatic IM'],
  [5, 'Guide System'],
  [6, 'IM'],
  [7, 'Room'],
  [8, 'Panic'],
  [9, 'Guardian'],
  [10, 'Automatic Helper'],
  [11, 'Discussion'],
  [12, 'Selfie'],
  [14, 'Photo'],
  [15, 'Ambassador'],
]);

export const describeReportSource = (sourceId: number): string => REPORT_SOURCES.get(sourceId) ?? 'Unknown';

export const REPORT_CLOCK_MILLISECONDS = 15_000;

const listAgeUnits = ({ sentAt }: StaffReport, now: number): readonly [larger: string, smaller: string] => {
  const [hours, minutes] = splitSeconds((now - sentAt) / MILLISECONDS_PER_SECOND);
  if (hours >= HOURS_PER_DAY) return [`${Math.floor(hours / HOURS_PER_DAY)}d`, `${hours % HOURS_PER_DAY}h`];
  return [`${hours}h`, `${minutes}m`];
};

export const ReportAge = (props: { readonly report: StaffReport; readonly now: number }) => {
  const units = () => listAgeUnits(props.report, props.now);
  const shortAge = () => {
    const [larger, smaller] = units();
    return larger.length > LONGEST_PAIRED_UNIT ? larger : `${larger} ${smaller}`;
  };
  return <span title={`Open for ${units().join(' ')}`}>{shortAge()}</span>;
};

interface ReportRowProps extends StaffWindowProps {
  readonly report: StaffReport;
  readonly topic: string;
  readonly now: number;
  readonly tab: ReportTab;
  readonly isStriped: boolean;
}

const ReportRow = (props: ReportRowProps) => {
  const { staff } = props.controls;
  return (
    <div class={styles['report']} data-striped={props.isStriped ? '' : undefined}>
      <span class={styles['texts']}>
        <span>{props.report.priority}</span>
        <span title={props.topic}>{props.topic}</span>
        <span>{describeReportSource(props.report.sourceId)}</span>
        <span title={props.report.reported?.name}>{props.report.reported?.name}</span>
        <span class={styles['age']}>
          <ArtIcon name={props.report.reported ? 'staff-reported-player' : 'staff-reported-room'} title="" />
          <ReportAge report={props.report} now={props.now} />
        </span>
        <Show when={props.tab === 'mine'}>
          <span>{props.report.text === '' ? 0 : 1}</span>
        </Show>
        <Show when={props.tab === 'picked'}>
          <span>{props.report.handler?.name}</span>
        </Show>
      </span>
      <Show when={props.tab === 'open'}>
        <PushButton onPress={() => staff.commands.takeReport(props.report.id)}>pick</PushButton>
      </Show>
      <Show when={props.tab === 'mine'}>
        <PushButton onPress={() => staff.windows.open({ kind: 'report', id: props.report.id })}>handle</PushButton>
        <PushButton onPress={() => staff.commands.releaseReports([props.report.id])}>release</PushButton>
      </Show>
    </div>
  );
};

const ReportHeader = (props: { readonly tab: ReportTab }) => (
  <div class={styles['header']}>
    <span>Score</span>
    <span>Category</span>
    <span>Type</span>
    <span>Player</span>
    <span>Open</span>
    <Show when={props.tab === 'mine'}>
      <span>Msgs</span>
    </Show>
    <Show when={props.tab === 'picked'}>
      <span>Picker</span>
    </Show>
  </div>
);

const findTab = ({ handler }: StaffReport, ownId: number | undefined): ReportTab => {
  if (!handler) return 'open';
  return handler.id === ownId ? 'mine' : 'picked';
};

const listMostUrgentFirst = (reports: Iterable<StaffReport>): readonly StaffReport[] =>
  [...reports].toSorted((one, other) => one.priority - other.priority || one.sentAt - other.sentAt);

export const findNextReport = (reports: Iterable<StaffReport>): StaffReport | undefined =>
  listMostUrgentFirst(reports).find(({ handler }) => !handler);

interface ReportListProps extends StaffWindowProps {
  readonly reports: readonly StaffReport[];
  readonly tab: ReportTab;
}

const ReportList = (props: ReportListProps) => {
  const { safety } = props.controls;
  const now = createClock(REPORT_CLOCK_MILLISECONDS);
  const texts = createMemo(() => safety.loadTopicTexts());
  return (
    <div class={styles['list']}>
      <Loading>
        <VirtualGrid entries={props.reports} cellHeight={ROW_HEIGHT}>
          {(report, position) => (
            <ReportRow
              {...props}
              report={report()}
              topic={describeTopic(report().topicId, safety.reports.topicGroups, texts())}
              now={now()}
              isStriped={position % 2 === 0}
            />
          )}
        </VirtualGrid>
      </Loading>
    </div>
  );
};

export const ReportBrowser = (props: StaffWindowProps) => {
  const { staff } = props.controls;
  const [tab, setTab] = createSignal<ReportTab>('open');
  const reportsById = followSource(staff.desk, (desk) => desk.reportsById);
  const reports = createMemo(() =>
    listMostUrgentFirst(reportsById().values()).filter(
      (report) => findTab(report, props.controls.player.details?.id) === tab(),
    ),
  );
  const takeNext = (): void => {
    const next = findNextReport(reportsById().values());
    if (next) staff.commands.takeReport(next.id);
  };
  const releaseAll = (): void => {
    staff.commands.releaseReports(reports().map(({ id }) => id));
  };
  return (
    <Panel
      title="Issue browser"
      frame="blue"
      rules={REPORT_BROWSER_RULES}
      onClose={() => staff.windows.closeWindow('reports')}
    >
      <div class={styles['browser']}>
        <TabBar tabs={TABS} chosen={tab()} look="low" onChoose={setTab} />
        <div class={styles['content']} data-tab={tab()}>
          <ReportHeader tab={tab()} />
          <ReportList {...props} reports={reports()} tab={tab()} />
          <Show when={tab() === 'mine'}>
            <span class={styles['releaseAll']}>
              <PushButton isDisabled={reports().length === 0} onPress={releaseAll}>
                release all
              </PushButton>
            </span>
          </Show>
        </div>
        <span class={styles['next']}>
          <PushButton onPress={takeNext}>Give me the next priority issue</PushButton>
        </span>
      </div>
    </Panel>
  );
};
