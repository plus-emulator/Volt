import styles from './progress-bar.module.css';

interface ProgressBarProps {
  readonly label: string;
  readonly progress: number;
  readonly goal: number;
}

export const ProgressBar = (props: ProgressBarProps) => (
  <span class={styles['progress']}>
    <progress class={styles['bar']} aria-label={props.label} value={props.progress} max={Math.max(1, props.goal)} />
    <span class={styles['numbers']}>
      {props.progress.toLocaleString()} / {props.goal.toLocaleString()}
    </span>
  </span>
);
