import type { ClassifiedPlayer } from '@volt/world';
import { IS_TOUCH } from '../is-phone.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './classes-window.module.css';
import { openStaffWindow } from './open-staff-window.ts';
import type { StaffWindowProps } from './staff-window-props.ts';
import staffStyles from './staff-windows.module.css';

interface ClassesWindowProps extends StaffWindowProps {
  readonly players: readonly ClassifiedPlayer[] | undefined;
}

const CLASSES_RULES: WindowRules = {
  size: [292, 224],
  place: [60, 4],
  margins: [25, 6, 7],
  resize: { width: [292], height: [100] },
};
const ROW_HEIGHT = IS_TOUCH ? 44 : 14;

export const ClassesWindow = (props: ClassesWindowProps) => (
  <Panel
    title="User Classifications"
    frame="blue"
    rules={CLASSES_RULES}
    onClose={() => props.controls.staff.windows.closeWindow('classes')}
  >
    <div class={styles['players']}>
      <VirtualGrid entries={props.players ?? []} cellHeight={ROW_HEIGHT}>
        {(player, position) => (
          <div class={styles['player']} data-striped={position % 2 === 0 ? '' : undefined}>
            <button
              class={staffStyles['name']}
              type="button"
              onClick={() => openStaffWindow(props.controls.staff, 'player', player().id)}
            >
              {player().name}
            </button>
            <span class={styles['class']} title={player().className}>
              {player().className}
            </span>
            <button
              class={staffStyles['name']}
              type="button"
              onClick={() => props.controls.staff.commands.visitPlayer(player().name)}
            >
              Visit
            </button>
          </div>
        )}
      </VirtualGrid>
    </div>
  </Panel>
);
