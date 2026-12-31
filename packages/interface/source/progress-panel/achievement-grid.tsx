import type { Achievement, NewThingId } from '@volt/world';
import { Repeat, Show } from 'solid-js';
import type { BadgeControls, BadgeText } from '../badge-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { AchievementCell } from './achievement-cell.tsx';
import styles from './category-achievements.module.css';

interface AchievementGridProps {
  readonly achievements: readonly Achievement[];
  readonly chosen: Achievement | undefined;
  readonly newIds: ReadonlySet<NewThingId>;
  readonly badges: BadgeControls;
  readonly describe: (achievement: Achievement) => BadgeText;
  readonly onChoose: (id: number) => void;
}

const CELL_WIDTH = 62;
const SPACED_CELL_WIDTH = 67;
const CELL_HEIGHT = 60;
const CELLS_PER_ROW = 6;
const LEAST_ROWS = 2;
const MOST_ROWS = 4;
const LEAST_PLACES = LEAST_ROWS * CELLS_PER_ROW;

export const AchievementGrid = (props: AchievementGridProps) => {
  const canScroll = () => props.achievements.length > MOST_ROWS * CELLS_PER_ROW;
  const rowCount = () =>
    Math.max(LEAST_ROWS, Math.min(MOST_ROWS, Math.ceil(props.achievements.length / CELLS_PER_ROW)));
  return (
    <div class={styles['badges']} style={{ '--row-count': rowCount() }} data-scrolls={canScroll() ? '' : undefined}>
      <Show when={props.achievements.length < LEAST_PLACES}>
        <div class={styles['places']} aria-hidden="true">
          <Repeat count={LEAST_PLACES}>{() => <span class={styles['cell']} />}</Repeat>
        </div>
      </Show>
      <VirtualGrid
        entries={props.achievements}
        cellWidth={canScroll() ? SPACED_CELL_WIDTH : CELL_WIDTH}
        cellHeight={CELL_HEIGHT}
      >
        {(achievement) => (
          <AchievementCell
            achievement={achievement()}
            title={props.describe(achievement()).title}
            isNew={props.newIds.has(achievement().id)}
            isChosen={achievement() === props.chosen}
            badges={props.badges}
            onChoose={() => props.onChoose(achievement().id)}
          />
        )}
      </VirtualGrid>
    </div>
  );
};
