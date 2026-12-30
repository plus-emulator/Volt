import { type Achievement, countReachedLevels } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { AchievementDetails } from './achievement-details.tsx';
import styles from './category-achievements.module.css';
import type { SectionProps } from './section-props.ts';
import { useWindowTexts } from '../window-texts.tsx';

const CELL_WIDTH = 62;
const CELL_HEIGHT = 60;

interface CategoryAchievementsProps {
  readonly title: string;
  readonly achievements: readonly Achievement[];
  readonly reachedCount: number;
  readonly levelCount: number;
  readonly controls: SectionProps['controls'];
  readonly onBack: () => void;
}

export const CategoryAchievements = (props: CategoryAchievementsProps) => {
  const [chosenId, setChosenId] = createSignal<number>();
  const text = useWindowTexts();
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
          {text('achievements.details.categoryprogress', {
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
        {(achievement) => <AchievementDetails achievement={achievement()} controls={props.controls} />}
      </Show>
    </>
  );
};
