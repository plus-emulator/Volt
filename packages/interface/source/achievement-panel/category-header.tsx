import { CategoryPicture, type MissingPictures } from './category-picture.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './category-achievements.module.css';
import { type CategoryGroup, countLevels, countReached } from './group-by-category.ts';

interface CategoryHeaderProps {
  readonly title: string;
  readonly group: CategoryGroup;
  readonly missingPictures: MissingPictures;
  readonly controls: Pick<HotelControls, 'badges' | 'locateImage'>;
  readonly onBack: () => void;
}

export const CategoryHeader = (props: CategoryHeaderProps) => {
  const text = useWindowTexts();
  const values = () => ({
    progress: countReached(props.group.achievements),
    limit: countLevels(props.group.achievements),
  });
  return (
    <header class={styles['header']}>
      <button class={styles['back']} type="button" aria-label="Back to the categories" onClick={() => props.onBack()}>
        «
      </button>
      <strong class={styles['name']}>{props.title}</strong>
      <span class={styles['count']}>{text('achievements.details.categoryprogress', values())}</span>
      <span class={styles['picture']}>
        <CategoryPicture
          path={`Quests/achicon_${props.group.category}.png`}
          achievements={props.group.achievements}
          missingPictures={props.missingPictures}
          controls={props.controls}
        />
      </span>
    </header>
  );
};
