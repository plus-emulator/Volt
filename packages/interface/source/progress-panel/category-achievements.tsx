import { type Achievement, countReachedLevels } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { fillText } from '../fill-text.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import type { ProgressDescriber } from '../progress-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { AchievementDetails } from './achievement-details.tsx';
import styles from './category-achievements.module.css';
import type { SectionProps } from './section-props.ts';

const CELL_WIDTH = 62;
const CELL_HEIGHT = 60;

interface CategoryAchievementsProps {
  readonly title: string;
  readonly achievements: readonly Achievement[];
  readonly reachedCount: number;
  readonly levelCount: number;
  readonly describe: ProgressDescriber;
  readonly controls: SectionProps['controls'];
  readonly onBack: () => void;
}

export const CategoryAchievements = (props: CategoryAchievementsProps) => {
  const [chosenId, setChosenId] = createSignal<number>();
  const describeBadge = createMemo(() => props.controls.badges.loadAchievementDescriber());
  const chosen = () => props.achievements.find(({ id }) => id === chosenId()) ?? props.achievements[0];
  return (
    <>
      <header class={styles['header']}>
        <button class={styles['back']} type="button" aria-label="Back to the categories" onClick={() => props.onBack()}>
          «
        </button>
        <strong class={styles['name']}>{props.title}</strong>
        <span class={styles['count']}>
          {fillText(props.describe('achievements.details.categoryprogress').title || '%progress%/%limit%', {
            progress: props.reachedCount,
            limit: props.levelCount,
          })}
        </span>
        <img
          class={styles['picture']}
          src={props.controls.badges.locateBadge(props.achievements[0]?.badgeCode ?? '')}
          alt=""
        />
      </header>
      <div class={styles['badges']}>
        <VirtualGrid entries={props.achievements} cellWidth={CELL_WIDTH} cellHeight={CELL_HEIGHT}>
          {(achievement) => (
            <span class={styles['cell']} data-reached={countReachedLevels(achievement()) > 0 ? '' : undefined}>
              <IconCell
                title={describeBadge()(achievement().badgeCode).title}
                label={describeBadge()(achievement().badgeCode).title}
                iconUrl={props.controls.badges.locateBadge(achievement().badgeCode)}
                isSelected={achievement() === chosen()}
                onSelect={() => setChosenId(achievement().id)}
              />
            </span>
          )}
        </VirtualGrid>
      </div>
      <Show when={chosen()}>
        {(achievement) => (
          <AchievementDetails achievement={achievement()} describe={props.describe} controls={props.controls} />
        )}
      </Show>
    </>
  );
};
