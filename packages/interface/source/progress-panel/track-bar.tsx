import { createEffect, createMemo } from 'solid-js';
import { createHeldValue } from '../create-held-value.ts';
import { isPageStill } from '../is-page-still.ts';
import { createBarMotion } from './create-bar-motion.ts';
import styles from './track-bar.module.css';

interface TrackBarProps {
  readonly level: number;
  readonly progress: number;
  readonly goal: number;
}

const COLOR_MILLISECONDS = 300;

export const TrackBar = (props: TrackBarProps) => {
  const place = createMemo(() => ({
    stage: props.level,
    share: props.goal <= 0 ? 1 : Math.min(1, Math.max(0, props.progress / props.goal)),
  }));
  const { isHeld, release, shown } = createHeldValue(place, (before, after) =>
    before.stage !== after.stage && !isPageStill() ? { ...before, share: 1 } : undefined,
  );
  const motion = createBarMotion(shown);
  createEffect(
    () => (isHeld() ? motion().milliseconds + COLOR_MILLISECONDS : undefined),
    (wait) => {
      if (wait === undefined) return undefined;
      const timer = setTimeout(release, wait);
      return () => clearTimeout(timer);
    },
  );
  return (
    <span class={styles['bar']}>
      <span
        class={styles['fill']}
        style={{ '--done': motion().share, '--motion': `${motion().milliseconds}ms` }}
        data-is-full={motion().share === 1 ? '' : undefined}
        data-is-empty={motion().share === 0 ? '' : undefined}
      />
    </span>
  );
};
