import { createMemo, Loading } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import styles from './group-badge-image.module.css';

interface GroupBadgeImageProps {
  readonly code: string;
  readonly loadBadgeImage: GroupControls['loadBadgeImage'];
}

const PaintedBadge = (props: GroupBadgeImageProps) => {
  const code = createMemo(() => props.code);
  const image = createMemo(() => props.loadBadgeImage(code()));
  return <PaintedImage image={image()} />;
};

export const GroupBadgeImage = (props: GroupBadgeImageProps) => (
  <span class={styles['frame']}>
    <Loading>
      <PaintedBadge code={props.code} loadBadgeImage={props.loadBadgeImage} />
    </Loading>
  </span>
);
