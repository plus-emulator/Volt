import type { PastVisit } from '@volt/world';
import { Show } from 'solid-js';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import type { StaffPageProps } from './staff-page-props.ts';
import styles from './staff-panel.module.css';

interface PastVisitsProps extends StaffPageProps {
  readonly visits: readonly PastVisit[] | undefined;
}

const ROW_HEIGHT = 48;

const describeTime = ({ hour, minute }: PastVisit): string =>
  `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} UTC`;

export const PastVisits = (props: PastVisitsProps) => {
  const visits = () => props.visits ?? [];
  return (
    <div class={styles['rows']}>
      <Show when={visits().length > 0} fallback={props.visits ? 'No visits are known.' : 'Loading the visits…'}>
        <VirtualGrid entries={visits()} cellHeight={ROW_HEIGHT}>
          {(visit) => (
            <button
              class={styles['row']}
              type="button"
              onClick={() => props.controls.staff.commands.inspectRoom(visit().roomId)}
            >
              <b>{visit().roomName}</b>
              <span>{describeTime(visit())}</span>
            </button>
          )}
        </VirtualGrid>
      </Show>
    </div>
  );
};
