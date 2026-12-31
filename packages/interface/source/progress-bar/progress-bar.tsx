import styles from './progress-bar.module.css';

interface ProgressBarProps {
  readonly text: string;
  readonly progress: number;
  readonly goal: number;
}

export const ProgressBar = (props: ProgressBarProps) => (
  <span class={styles['progress']}>
    <progress class={styles['bar']} aria-label={props.text} value={props.progress} max={Math.max(1, props.goal)} />
    <span class={styles['text']}>{props.text}</span>
  </span>
);
