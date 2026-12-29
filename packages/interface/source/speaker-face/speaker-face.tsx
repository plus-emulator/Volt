import { createMemo, Show } from 'solid-js';
import { paintCanvas } from '../paint-canvas.ts';
import type { RoomView } from '../room-view.ts';
import styles from './speaker-face.module.css';

interface SpeakerFaceProps {
  readonly speaker: Parameters<RoomView['loadPortrait']>[0];
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const SpeakerFace = (props: SpeakerFaceProps) => {
  const portrait = createMemo(() => props.loadPortrait(props.speaker));
  return (
    <Show when={portrait()}>
      {(shown) => (
        <span class={styles['backdrop']} data-face style={{ '--shirt-color': shown().shirtColor }}>
          <canvas ref={(canvas) => paintCanvas(canvas, shown().face)} class={styles['face']} />
        </span>
      )}
    </Show>
  );
};
