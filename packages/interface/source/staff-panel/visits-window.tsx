import type { PastVisit } from '@volt/world';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import type { StaffPageProps } from './staff-page-props.ts';
import styles from './visits-window.module.css';
import { openStaffWindow } from './open-staff-window.ts';

interface VisitsWindowProps extends StaffPageProps {
  readonly id: number;
  readonly visits: readonly PastVisit[] | undefined;
}

const VISITS_RULES: WindowRules = {
  size: [292, 224],
  place: [60, 4],
  margins: [25, 6, 7],
  resize: { width: [150], height: [100] },
};
const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 14;

const describeTime = ({ hour, minute }: PastVisit): string =>
  `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

export const VisitsWindow = (props: VisitsWindowProps) => (
  <Panel
    title="Room visits"
    frame="blue"
    rules={VISITS_RULES}
    onClose={() => props.controls.staff.windows.closeWindow('visits', props.id)}
  >
    <div class={styles['visits']}>
      <VirtualGrid entries={props.visits ?? []} cellHeight={ROW_HEIGHT}>
        {(visit) => (
          <div class={styles['visit']}>
            <button type="button" onClick={() => openStaffWindow(props.controls.staff, 'room', visit().roomId)}>
              {visit().roomName}
            </button>
            <span>{describeTime(visit())}</span>
            <button type="button" onClick={() => props.onEnterRoom(visit().roomId)}>
              Enter
            </button>
          </div>
        )}
      </VirtualGrid>
    </div>
  </Panel>
);
