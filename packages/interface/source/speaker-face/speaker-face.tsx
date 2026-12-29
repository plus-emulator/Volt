import { createMemo, Loading, Show } from 'solid-js';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './speaker-face.module.css';

interface SpeakerFaceProps {
  readonly speaker: Parameters<RoomView['loadPortrait']>[0];
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const SpeakerFace = (props: SpeakerFaceProps) => {
  const portrait = createMemo(() => props.loadPortrait(props.speaker));
  return (
    <Loading on={props.speaker.figure}>
      <Show when={portrait()}>
        {(shown) => (
          <span class={styles['backdrop']} data-face style={{ '--shirt-color': shown().shirtColor }}>
            <PaintedImage image={shown().face} />
          </span>
        )}
      </Show>
    </Loading>
  );
};
