import { Show, useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import styles from './figure-field.module.css';

const SOUTH = 4;
const FIGURE_PART = 1;

export const figureField: WiredField = (props) => {
  const { loadFigureImage } = useContext(PainterProvider);
  return (
    <>
      <div class={styles['figure']}>
        <Show when={props.form.readPart(FIGURE_PART)}>
          {(figure) => (
            <LoadedImage
              source={figure()}
              load={(shown) => loadFigureImage({ kind: 'player', figure: shown }, SOUTH)}
            />
          )}
        </Show>
      </div>
      <PushButton onPress={() => props.form.writePart(FIGURE_PART, props.form.controls.wired.readOwnAvatar().figure)}>
        {props.form.text('wiredfurni.params.capture.figure')}
      </PushButton>
    </>
  );
};
