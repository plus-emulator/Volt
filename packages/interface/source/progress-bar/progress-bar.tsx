import styles from './progress-bar.module.css';
import { createRunningBar } from './create-running-bar.ts';

interface ProgressBarProps {
  readonly subject: string | number;
  readonly progress: number;
  readonly goal: number;
  readonly length: number;
  readonly describe: (shownProgress: number) => string;
  readonly onArrive?: () => void;
}

export const ProgressBar = (props: ProgressBarProps) => {
  const { filledShare, ripeness, shownProgress } = createRunningBar(
    () => ({ subject: props.subject, progress: props.progress, goal: props.goal }),
    () => props.length,
    () => props.onArrive?.(),
  );
  return (
    <span class={styles['progress']} data-part="progress" style={{ '--ripe': ripeness() }}>
      <progress class={styles['bar']} aria-label={props.describe(props.progress)} value={filledShare()} max={1} />
      <span class={styles['text']}>{props.describe(shownProgress())}</span>
    </span>
  );
};
