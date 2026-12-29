import type { StaffReport } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { describeTopic } from '../describe-topic.ts';
import { followSource } from '../follow-source.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import type { StaffPageProps } from './staff-page-props.ts';
import styles from './staff-panel.module.css';

const ROW_HEIGHT = 64;

const describeParties = ({ reported, sender }: StaffReport): string =>
  `${sender.name} reports ${reported?.name ?? 'a room'}`;

export const ReportQueue = (props: StaffPageProps) => {
  const { safety, staff } = props.controls;
  const reportsById = followSource(staff.desk, (desk) => desk.reportsById);
  const reports = createMemo(() => [...reportsById().values()].toSorted((one, other) => one.sentAt - other.sentAt));
  const texts = createMemo(() => safety.loadTopicTexts());
  return (
    <div class={styles['rows']}>
      <Well>
        <Show when={reports().length > 0} fallback={<p class={styles['empty']}>Nobody waits for help.</p>}>
          <Loading>
            <VirtualGrid entries={reports()} cellHeight={ROW_HEIGHT}>
              {(report) => (
                <button
                  class={styles['row']}
                  type="button"
                  onClick={() => staff.desk.open({ kind: 'report', id: report().id })}
                >
                  <b>{describeTopic(report().topicId, safety.reports.topicGroups, texts())}</b>
                  <span>{describeParties(report())}</span>
                  <span>
                    {describeMoment(report().sentAt)} · {report().handler?.name ?? 'Nobody handles this yet'}
                  </span>
                </button>
              )}
            </VirtualGrid>
          </Loading>
        </Show>
      </Well>
    </div>
  );
};
