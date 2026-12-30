import styles from './achievement-bar.module.css';

interface AchievementBarProps {
  readonly text: string;
  readonly progress: number;
  readonly goal: number;
}

export const AchievementBar = (props: AchievementBarProps) => (
  <span class={styles['bar']}>
    <progress class={styles['fill']} aria-label={props.text} value={props.progress} max={Math.max(1, props.goal)} />
    <span class={styles['text']}>{props.text}</span>
  </span>
);
