import type { OwnedEffect } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createEffectClock } from '../effect-clock.ts';
import type { EffectControls } from '../effect-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './effect-rows.module.css';

const TIME_LEFT_KEYS = {
  days: 'widgets.memenu.effects.active.daysleft',
  time: 'widgets.memenu.effects.active.timeleft',
} as const;

interface EffectRowProps {
  readonly effect: OwnedEffect;
  readonly title: string;
  readonly iconUrl: string;
  readonly isWorn: boolean;
  readonly commands: EffectControls['commands'];
}

const EffectLabel = (props: Pick<EffectRowProps, 'effect' | 'title' | 'iconUrl'> & { children: SolidElement }) => (
  <>
    <img class={styles['picture']} src={props.iconUrl} alt="" decoding="async" />
    <Show when={props.effect.unusedCount > 1}>
      <span class={styles['count']}>{props.effect.unusedCount}</span>
    </Show>
    <strong class={styles['name']}>{props.title}</strong>
    {props.children}
  </>
);

const StartedEffect = (props: EffectRowProps) => {
  const readText = useWindowTexts();
  const clock = createEffectClock(() => props.effect);
  return (
    <button
      class={styles['row']}
      type="button"
      aria-pressed={props.isWorn ? 'true' : 'false'}
      onClick={() => (props.isWorn ? props.commands.takeOff() : props.commands.wear(props.effect.id))}
    >
      <EffectLabel {...props}>
        <span class={styles['hint']}>
          <ArtIcon name={props.isWorn ? 'effect-pause' : 'effect-play'} title="" />
        </span>
        <span class={styles['time']} style={{ '--share': clock.share() }}>
          {clock.describe(readText, TIME_LEFT_KEYS)}
        </span>
      </EffectLabel>
    </button>
  );
};

export const EffectRow = (props: EffectRowProps) => {
  const readText = useWindowTexts();
  return (
    <Show
      when={props.effect.endsAt !== undefined}
      fallback={
        <div class={styles['row']}>
          <EffectLabel {...props}>
            <span class={styles['start']}>
              <PushButton onPress={() => props.commands.start(props.effect.id)}>
                {readText('widgets.memenu.effects.activate')}
              </PushButton>
            </span>
          </EffectLabel>
        </div>
      }
    >
      <StartedEffect {...props} />
    </Show>
  );
};
