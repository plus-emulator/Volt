import { type Achievement, countReachedLevels, findReachedBadge } from '@volt/world';
import { AwaitedBadge } from '../awaited-badge/awaited-badge.tsx';
import type { BadgeControls } from '../badge-controls.ts';
import styles from './category-achievements.module.css';

interface AchievementCellProps {
  readonly achievement: Achievement;
  readonly title: string;
  readonly isNew: boolean;
  readonly isChosen: boolean;
  readonly badges: BadgeControls;
  readonly onChoose: () => void;
}

export const AchievementCell = (props: AchievementCellProps) => (
  <button
    class={styles['cell']}
    type="button"
    title={props.title}
    aria-label={props.title}
    aria-pressed={props.isChosen ? 'true' : 'false'}
    data-new={props.isNew ? '' : undefined}
    data-reached={countReachedLevels(props.achievement) > 0 ? '' : undefined}
    onClick={() => props.onChoose()}
  >
    <AwaitedBadge url={props.badges.locateBadge(findReachedBadge(props.achievement))} />
  </button>
);
