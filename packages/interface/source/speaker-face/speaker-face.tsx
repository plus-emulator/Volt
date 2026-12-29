import { createMemo, Loading, Show, useContext } from 'solid-js';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { type Painters, PainterProvider } from '../painters.ts';
import styles from './speaker-face.module.css';

interface SpeakerFaceProps {
  readonly speaker: Parameters<Painters['loadPortrait']>[0];
}

export const SpeakerFace = (props: SpeakerFaceProps) => {
  const { loadPortrait } = useContext(PainterProvider);
  const portrait = createMemo(() => loadPortrait(props.speaker));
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
