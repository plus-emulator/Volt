import type { ShownPicture } from '@volt/world';
import { Show } from 'solid-js';
import { PictureBar } from './picture-bar.tsx';
import { readLevel, readRange } from './picture-look.ts';
import styles from './variable-pictures.module.css';

const THIN_BAR = 1;
const LEVEL_WITH_POINTS = 21;

export const PictureLevel = (props: { readonly shown: ShownPicture }) => {
  const hasPoints = () => props.shown.picture.shape === LEVEL_WITH_POINTS;
  const barShape = () => (hasPoints() ? THIN_BAR : Number(props.shown.picture.options.get('sub_renderer')));
  return (
    <div class={[styles['level'], hasPoints() && styles['detailed']]}>
      <span class={styles['levelNumber']}>{readLevel(props.shown)}</span>
      <div class={styles['points']}>
        <Show when={hasPoints()}>
          <span>
            {props.shown.value}/{readRange(props.shown)[1]}
          </span>
        </Show>
        <PictureBar shown={props.shown} shape={barShape()} />
      </div>
    </div>
  );
};
