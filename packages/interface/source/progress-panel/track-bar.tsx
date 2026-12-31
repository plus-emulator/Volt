import styles from './track-bar.module.css';

interface TrackBarProps {
  readonly progress: number;
  readonly goal: number;
}

export const TrackBar = (props: TrackBarProps) => {
  const done = () => (props.goal <= 0 ? 1 : Math.min(1, Math.max(0, props.progress / props.goal)));
  return (
    <span class={styles['bar']}>
      <span
        class={styles['fill']}
        style={{ '--done': done() }}
        data-is-full={done() === 1 ? '' : undefined}
        data-is-empty={done() === 0 ? '' : undefined}
      />
    </span>
  );
};
