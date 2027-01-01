import { createEffect, onCleanup, Show } from 'solid-js';
import type { FigurePainter, FigurePreview } from '../figure-controls.ts';
import { NO_EFFECT } from '../follow-worn-effect.ts';
import type { PlayerStyle } from './create-style.ts';
import styles from './dressed-figure.module.css';

const DIRECTION = 4;
const ZOOM = 2;
const LIFTS = [-9, -8, -5, -3, 3, 5, 8, 9];

interface DressedFigureProps {
  readonly painter: FigurePainter;
  readonly style: PlayerStyle;
}

const Clouds = () => (
  <span
    class={styles['clouds']}
    style={{ '--lift': `${LIFTS[Math.floor(Math.random() * LIFTS.length)] ?? 0}` }}
    aria-hidden="true"
  >
    <span />
    <span />
    <span />
  </span>
);

export const DressedFigure = (props: DressedFigureProps) => {
  let preview: Promise<FigurePreview> | undefined;
  createEffect(
    () => ({ figure: props.style.described().figure, effectNumber: NO_EFFECT, direction: DIRECTION }),
    (previewed) => void preview?.then(({ show }) => show(previewed)),
  );
  onCleanup(() => void preview?.then(({ close }) => close()));
  return (
    <div class={styles['stage']}>
      <div
        ref={(stage) => {
          preview = props.painter.openPreview(stage, ZOOM);
        }}
        class={styles['figure']}
      />
      <Show when={props.style.drawCount()} keyed>
        <Clouds />
      </Show>
    </div>
  );
};
