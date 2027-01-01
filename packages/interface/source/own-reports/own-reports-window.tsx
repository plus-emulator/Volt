import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { describeTopic } from '../describe-topic.ts';
import { followSource } from '../follow-source.ts';
import { BubbleBox } from '../help-bubble/bubble-box.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { type RowId } from '../wired-table/wired-table-row.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { listReportColumns } from './list-report-columns.ts';
import styles from './own-reports.module.css';
import { ReportStatus } from './report-status.tsx';

interface OwnReportsWindowProps {
  readonly controls: Pick<HotelControls, 'links' | 'safety'>;
  readonly onClose: () => void;
}

const NO_ROW = 0;
const OWN_REPORTS_RULES: WindowRules = { size: [538, 220], place: 'center', margins: [36, 0, 0] };

export const OwnReportsWindow = (props: OwnReportsWindowProps) => {
  loadPanelArt('help-bubble');
  const readText = useWindowTexts();
  const { commands, faqUrl, loadTopicTexts, reports: source } = props.controls.safety;
  const topicTexts = createMemo(() => loadTopicTexts());
  const topicGroups = followSource(source, (reports) => reports.topicGroups);
  const sent = followSource(source, (reports) => reports.sent);
  const [askedId, setAskedId] = createSignal<RowId>();
  const asked = createMemo(() => sent().find(({ id }) => id === askedId()));
  const columns = createMemo(() =>
    listReportColumns({
      readText,
      describeTopic: (topicId) => describeTopic(topicId, topicGroups(), topicTexts()),
      isAsked: (id) => id === askedId(),
      onAsk: (id) => setAskedId((previous) => (previous === id ? undefined : id)),
    }),
  );
  onSettled(commands.requestSentReports);
  return (
    <Panel title={readText('report.status.title')} rules={OWN_REPORTS_RULES} onClose={props.onClose}>
      <div class={styles['reports']}>
        <WiredTable
          label={readText('report.status.title')}
          columns={columns()}
          rows={sent()}
          selectedId={NO_ROW}
          onPoint={(id) => setAskedId((previous) => previous && id)}
        />
        <Show when={sent().length === 0}>
          <p class={styles['empty']}>{readText('report.status.no_reports')}</p>
        </Show>
        <Show when={asked()}>
          {(report) => (
            <BubbleBox isOpenAtFirst onClose={() => setAskedId(undefined)}>
              <ReportStatus
                report={report()}
                helpUrl={faqUrl}
                links={props.controls.links}
                onAppeal={() => commands.appealReport(report().id)}
              />
            </BubbleBox>
          )}
        </Show>
      </div>
    </Panel>
  );
};
