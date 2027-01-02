import type { CommunityGoal } from '@volt/world';
import { For, Show, untrack } from 'solid-js';
import { PictureChoice } from './picture-choice.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { createNeedle } from './create-needle.ts';
import { findLevelFrame, findSideFrame, LEVEL_FRAMES } from './find-needle-frame.ts';
import styles from './goal-meter.module.css';

interface GoalMeterProps {
  readonly goal: CommunityGoal;
  readonly hasSides: boolean;
  readonly locateImage: (path: string) => string;
}

const LEVELS = [1, 2, 3] as const;
const LEVEL_PLACES = { 1: styles['first'], 2: styles['second'], 3: styles['third'] } as const;

export const GoalMeter = (props: GoalMeterProps) => {
  loadPanelArt('campaign-widgets');
  const hasSides = untrack(() => props.hasSides);
  const frame = createNeedle(() => (hasSides ? findSideFrame : findLevelFrame)(props.goal), !hasSides);
  const isReached = (level: (typeof LEVELS)[number]): boolean => !hasSides && frame() >= LEVEL_FRAMES[level];
  const locateAll = (name: string, hasPlain = false): readonly string[] =>
    [`${name}_${props.goal.code}`, ...(hasPlain ? [name] : [])].map((file) =>
      props.locateImage(`reception/${file}.png`),
    );
  return (
    <div class={styles['meter']} aria-hidden="true">
      <PictureChoice class={styles['dial']} urls={locateAll('meter_level_0', true)} />
      <For each={LEVELS}>
        {(level) => (
          <>
            <Show when={isReached(level)}>
              <PictureChoice class={LEVEL_PLACES[level]} urls={locateAll(`meter_level_${level}`, true)} />
            </Show>
            <Show when={!hasSides}>
              <PictureChoice
                class={LEVEL_PLACES[level]}
                urls={locateAll(`meter_level_${level}_icon${isReached(level) ? '' : '_locked'}`)}
              />
            </Show>
          </>
        )}
      </For>
      <span class={styles['needle']} style={{ '--needle': `var(--icon-goal-needle-${frame()})` }} />
    </div>
  );
};
