import { type FurniturePainter, PaintedImage, type PluginApi } from '@volt/plugin-api';
import { createMemo, Loading, Show } from 'solid-js';
import type { ChosenFurniture } from '../create-deletion.ts';
import styles from './furniture-head.module.css';

interface FurnitureHeadProps {
  readonly hotel: PluginApi;
  readonly furniture: ChosenFurniture;
  readonly owned: number;
}

const ROTATION = 2;

export const FurnitureHead = (props: FurnitureHeadProps) => {
  const { loadFurniturePainter, text } = props.hotel;
  const painter = createMemo(() => loadFurniturePainter(props.furniture.top));
  const paint = ({ paint: paintPose, rotations }: FurniturePainter): ImageData | undefined =>
    paintPose(rotations.includes(ROTATION) ? ROTATION : (rotations[0] ?? 0), props.furniture.top.state);
  return (
    <div class={styles['head']}>
      <div class={styles['picture']}>
        <Loading>
          <Show when={painter()}>{(loaded) => <PaintedImage image={paint(loaded())} />}</Show>
        </Loading>
      </div>
      <div class={styles['about']}>
        <strong class={styles['name']}>{props.furniture.name}</strong>
        <span class={styles['owned']}>{text('owned', { count: props.owned.toLocaleString() })}</span>
      </div>
    </div>
  );
};
