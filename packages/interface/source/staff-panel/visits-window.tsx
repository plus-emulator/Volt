import type { PastVisit, StaffAnswer } from '@volt/world';
import { IS_TOUCH } from '../is-phone.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { writeClockPart } from '../write-duration.ts';
import type { StaffWindowProps } from './staff-window-props.ts';
import staffStyles from './staff-windows.module.css';
import styles from './visits-window.module.css';
import { openStaffWindow } from './open-staff-window.ts';

interface VisitsWindowProps extends StaffWindowProps {
  readonly id: number;
  readonly visited: Extract<StaffAnswer, { readonly kind: 'visits' }> | undefined;
}

const VISITS_RULES: WindowRules = {
  size: [292, 224],
  place: [60, 4],
  margins: [25, 6, 7],
  resize: { width: [150], height: [100] },
};
const ROW_HEIGHT = IS_TOUCH ? 44 : 14;

const describeTime = ({ hour, minute }: PastVisit): string => `${writeClockPart(hour)}:${writeClockPart(minute)}`;

export const VisitsWindow = (props: VisitsWindowProps) => (
  <Panel
    title={props.visited ? `Room visits: ${props.visited.playerName}` : 'Room visits'}
    frame="blue"
    rules={VISITS_RULES}
    onClose={() => props.controls.staff.windows.closeWindow('visits', props.id)}
  >
    <div class={styles['visits']}>
      <VirtualGrid entries={props.visited?.visits ?? []} cellHeight={ROW_HEIGHT}>
        {(visit, position) => (
          <div class={styles['visit']} data-striped={position % 2 === 0 ? '' : undefined}>
            <button
              class={staffStyles['name']}
              type="button"
              onClick={() => openStaffWindow(props.controls.staff, 'room', visit().roomId)}
            >
              {visit().roomName}
            </button>
            <span>{describeTime(visit())}</span>
            <button
              class={staffStyles['name']}
              type="button"
              onClick={() => props.controls.navigator.enterRoom(visit().roomId)}
            >
              Enter
            </button>
          </div>
        )}
      </VirtualGrid>
    </div>
  </Panel>
);
