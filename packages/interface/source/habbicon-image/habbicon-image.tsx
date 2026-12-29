import { createMemo, Loading } from 'solid-js';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import styles from './habbicon-image.module.css';

interface HabbiconImageProps {
  readonly habbiconId: number;
  readonly loadImage: HabbiconControls['loadImage'];
}

const PaintedHabbicon = (props: HabbiconImageProps) => {
  const habbiconId = createMemo(() => props.habbiconId);
  const image = createMemo(() => props.loadImage(habbiconId()));
  return <PaintedImage image={image()} />;
};

export const HabbiconImage = (props: HabbiconImageProps) => (
  <span class={styles['frame']}>
    <Loading>
      <PaintedHabbicon habbiconId={props.habbiconId} loadImage={props.loadImage} />
    </Loading>
  </span>
);
