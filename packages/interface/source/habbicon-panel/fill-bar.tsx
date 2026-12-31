import styles from './fill-bar.module.css';

interface FillBarProps {
  readonly label: string;
  readonly progress: number;
  readonly goal: number;
}

export const FillBar = (props: FillBarProps) => (
  <progress
    class={styles['bar']}
    aria-label={props.label}
    value={props.progress}
    max={Math.max(1, props.goal)}
    data-full={props.goal > 0 && props.progress >= props.goal ? '' : undefined}
  />
);
