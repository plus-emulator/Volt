import type { OwnedEffect } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createEffectClock } from '../effect-clock.ts';
import styles from './effect-cell.module.css';
import cellStyles from './garment-cell.module.css';

interface EffectCellProps {
  readonly effect: OwnedEffect | undefined;
  readonly title: string;
  readonly locateIcon: (effectId: number) => string;
  readonly isChosen: boolean;
  readonly onChoose: () => void;
}

const TimeBar = (props: { readonly effect: OwnedEffect }) => {
  const clock = createEffectClock(() => props.effect);
  return <span class={styles['time']} style={{ '--share': clock.share() }} />;
};

export const EffectCell = (props: EffectCellProps) => (
  <button
    class={cellStyles['cell']}
    type="button"
    title={props.title}
    aria-label={props.title}
    aria-pressed={props.isChosen ? 'true' : 'false'}
    onPointerDown={({ button, pointerType }) => {
      if (button === 0 && pointerType === 'mouse') props.onChoose();
    }}
    onClick={() => props.onChoose()}
  >
    <Show when={props.effect} fallback={<ArtIcon name="garment-none" title={props.title} />}>
      {(effect) => (
        <>
          <img class={styles['picture']} src={props.locateIcon(effect().id)} alt="" decoding="async" />
          <Show when={effect().unusedCount > 1}>
            <span class={styles['count']}>{effect().unusedCount}</span>
          </Show>
          <Show when={effect().endsAt !== undefined || effect().isPermanent}>
            <TimeBar effect={effect()} />
          </Show>
        </>
      )}
    </Show>
  </button>
);
