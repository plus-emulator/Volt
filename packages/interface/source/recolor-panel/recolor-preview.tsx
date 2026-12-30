import { type FloorFurniture, writeColorProperties } from '@volt/world';
import { createMemo, Loading } from 'solid-js';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import styles from './recolor-panel.module.css';

interface RecolorPreviewProps {
  readonly furniture: FloorFurniture;
  readonly chosenCode: string;
  readonly loadFurniturePainter: FurniturePainterLoader;
}

export const RecolorPreview = (props: RecolorPreviewProps) => {
  const look = createMemo((): Parameters<FurniturePainterLoader>[0] => ({
    kind: 'floor',
    typeId: props.furniture.typeId,
    state: props.furniture.state,
  }));
  const painter = createMemo(() => props.loadFurniturePainter(look()));
  const paint = (properties: ReadonlyMap<string, string>) =>
    painter()?.paint(props.furniture.rotation, props.furniture.state, properties);
  return (
    <div class={styles['previews']}>
      <Loading>
        <span class={styles['preview']}>
          <PaintedImage image={paint(props.furniture.properties)} />
        </span>
        <span class={styles['arrow']} />
        <span class={styles['preview']}>
          <PaintedImage image={paint(writeColorProperties(Number.parseInt(props.chosenCode, 16)))} />
        </span>
      </Loading>
    </div>
  );
};
