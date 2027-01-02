import type { WidgetControls } from './campaign-widget-props.ts';
import styles from './custom-widget.module.css';

interface RewardBadgeProps {
  readonly badgeCode: string;
  readonly text: string;
  readonly controls: Pick<WidgetControls, 'badges'>;
}

export const RewardBadge = (props: RewardBadgeProps) => (
  <p class={styles['badge']}>
    <img src={props.controls.badges.locateBadge(props.badgeCode)} alt="" decoding="async" />
    {props.text}
  </p>
);
