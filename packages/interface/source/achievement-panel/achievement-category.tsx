import type { Achievement } from '@volt/world';
import { CountBadge } from '../count-badge/count-badge.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import styles from './achievement-category.module.css';
import { CategoryPicture, type MissingPictures } from './category-picture.tsx';

interface AchievementCategoryProps {
  readonly category: string;
  readonly title: string;
  readonly achievements: readonly Achievement[];
  readonly reachedCount: number;
  readonly levelCount: number;
  readonly newCount: number;
  readonly missingPictures: MissingPictures;
  readonly controls: Pick<HotelControls, 'badges' | 'locateImage'>;
  readonly onPress: () => void;
}

export const AchievementCategory = (props: AchievementCategoryProps) => (
  <button class={styles['category']} type="button" onClick={() => props.onPress()}>
    <CategoryPicture
      class={styles['picture']}
      path={`Quests/ach_category_${props.category}.png`}
      achievements={props.achievements}
      missingPictures={props.missingPictures}
      controls={props.controls}
    />
    <strong class={styles['title']}>{props.title}</strong>
    <span class={styles['count']}>{`${props.reachedCount}/${props.levelCount}`}</span>
    <span class={styles['new']}>
      <CountBadge count={props.newCount} label="new" />
    </span>
  </button>
);
