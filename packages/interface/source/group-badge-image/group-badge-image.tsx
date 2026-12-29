import { createMemo, Loading, Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { paintCanvas } from '../paint-canvas.ts';
import styles from './group-badge-image.module.css';

interface GroupBadgeImageProps {
  readonly code: string;
  readonly loadBadgeImage: GroupControls['loadBadgeImage'];
}

const PaintedBadge = (props: GroupBadgeImageProps) => {
  const code = createMemo(() => props.code);
  const image = createMemo(() => props.loadBadgeImage(code()));
  return (
    <Show when={image()} keyed>
      {(shown) => <canvas ref={(canvas) => paintCanvas(canvas, shown)} />}
    </Show>
  );
};

export const GroupBadgeImage = (props: GroupBadgeImageProps) => (
  <span class={styles['frame']}>
    <Loading>
      <PaintedBadge code={props.code} loadBadgeImage={props.loadBadgeImage} />
    </Loading>
  </span>
);
