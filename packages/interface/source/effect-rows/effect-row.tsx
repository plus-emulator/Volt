import type { OwnedEffect } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createCountdown } from '../create-countdown.ts';
import type { EffectControls } from '../effect-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { writeDuration } from '../write-duration.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import styles from './effect-rows.module.css';

const SECONDS_PER_DAY = 86_400;

interface EffectRowProps {
  readonly effect: OwnedEffect;
  readonly title: string;
  readonly iconUrl: string;
  readonly isWorn: boolean;
  readonly commands: EffectControls['commands'];
}

const describeTimeLeft = (seconds: number, readText: TextReader): string =>
  seconds > SECONDS_PER_DAY
    ? readText('widgets.memenu.effects.active.daysleft', { days_left: Math.floor(seconds / SECONDS_PER_DAY) })
    : readText('widgets.memenu.effects.active.timeleft', { time_left: writeDuration(seconds) });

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
  const secondsLeft = createCountdown(() => {
    const { endsAt, isPermanent } = props.effect;
    return isPermanent || endsAt === undefined ? undefined : endsAt - Date.now() + performance.now();
  });
  const share = () => (props.effect.isPermanent ? 1 : Math.min(1, secondsLeft() / Math.max(1, props.effect.seconds)));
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
        <span class={styles['time']} style={{ '--share': share() }}>
          {props.effect.isPermanent
            ? readText('avatareditor.effects.active.permanent')
            : describeTimeLeft(secondsLeft(), readText)}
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
