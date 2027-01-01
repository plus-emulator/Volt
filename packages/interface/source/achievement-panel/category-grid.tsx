import type { NewThingId } from '@volt/world';
import { createMemo, For, Repeat } from 'solid-js';
import { AchievementCategory } from './achievement-category.tsx';
import categoryStyles from './achievement-category.module.css';
import type { MissingPictures } from './category-picture.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressDescriber } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { type CategoryGroup, countLevels, countReached, WIRED_GAMES } from './group-by-category.ts';
import styles from './category-grid.module.css';

interface CategoryGridProps {
  readonly categories: readonly CategoryGroup[];
  readonly score: number;
  readonly newIds: ReadonlySet<NewThingId>;
  readonly describe: ProgressDescriber;
  readonly missingPictures: MissingPictures;
  readonly controls: Pick<HotelControls, 'badges' | 'locateImage'>;
  readonly onChoose: (category: string) => void;
}

const LEAST_PLACES = 9;
const EMPTY_PICTURE = 'Quests/achievement_category_bkg_empty_3.png';

export const CategoryGrid = (props: CategoryGridProps) => {
  const text = useWindowTexts();
  const shown = () => props.categories.filter(({ category }) => category !== WIRED_GAMES);
  const listed = () => props.categories.flatMap(({ achievements }) => achievements);
  const reachedCount = createMemo(() => countReached(listed()));
  const levelCount = createMemo(() => countLevels(listed()));
  return (
    <>
      <div class={styles['categories']}>
        <For each={shown()} keyed={({ category }) => category}>
          {(group) => (
            <AchievementCategory
              category={group().category}
              title={props.describe(`quests.${group().category}`).title}
              achievements={group().achievements}
              reachedCount={countReached(group().achievements)}
              levelCount={countLevels(group().achievements)}
              newCount={group().achievements.filter(({ id }) => props.newIds.has(id)).length}
              missingPictures={props.missingPictures}
              controls={props.controls}
              onPress={() => props.onChoose(group().category)}
            />
          )}
        </For>
        <Repeat count={Math.max(0, LEAST_PLACES - shown().length)}>
          {() => (
            <span
              class={categoryStyles['empty']}
              style={{ '--picture': `url("${props.controls.locateImage(EMPTY_PICTURE)}")` }}
            />
          )}
        </Repeat>
      </div>
      <span class={styles['total']}>
        <ProgressBar
          subject="total"
          progress={reachedCount()}
          goal={levelCount()}
          length={246}
          describe={(progress) => text('achievements.categories.totalprogress', { progress, limit: levelCount() })}
        />
      </span>
      <p class={styles['score']}>{text('achievements.categories.score', { score: props.score })}</p>
    </>
  );
};
