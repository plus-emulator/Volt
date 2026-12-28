import type { Avatar } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import styles from './speaker-face.module.css';

interface SpeakerFaceProps {
  readonly speaker: Avatar;
  readonly loadPortrait: RoomView['loadPortrait'];
}

const paintFace = (canvas: HTMLCanvasElement, face: ImageData): void => {
  canvas.width = face.width;
  canvas.height = face.height;
  canvas.getContext('2d')?.putImageData(face, 0, 0);
};

export const SpeakerFace = (props: SpeakerFaceProps) => {
  const portrait = createMemo(() => props.loadPortrait(props.speaker));
  return (
    <Show when={portrait()}>
      {(shown) => (
        <span class={styles['backdrop']} style={{ 'background-color': shown().shirtColor }}>
          <canvas ref={(canvas) => paintFace(canvas, shown().face)} class={styles['face']} />
        </span>
      )}
    </Show>
  );
};
