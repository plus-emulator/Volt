import styles from './achievement-category.module.css';

interface AchievementCategoryProps {
  readonly title: string;
  readonly pictureUrl: string;
  readonly reachedCount: number;
  readonly levelCount: number;
  readonly onPress: () => void;
}

export const AchievementCategory = (props: AchievementCategoryProps) => (
  <button
    class={styles['category']}
    type="button"
    data-reached={props.reachedCount > 0 ? '' : undefined}
    onClick={() => props.onPress()}
  >
    <strong class={styles['title']}>{props.title}</strong>
    <img class={styles['picture']} src={props.pictureUrl} alt="" loading="lazy" decoding="async" />
    <span class={styles['count']}>
      {props.reachedCount}/{props.levelCount}
    </span>
  </button>
);
