import { PaintedImage } from '@volt/plugin-api';
import { createMemo, createSignal, Loading, Show } from 'solid-js';
import type { FishLook, FishPainter } from '../fish-painter.ts';
import styles from './fish-picture.module.css';

interface FishPictureProps {
  readonly look: FishLook;
  readonly painter: FishPainter;
  readonly isShadow?: boolean;
}

const PaintedFish = (props: Pick<FishPictureProps, 'look' | 'painter'>) => {
  const image = createMemo(() => props.painter.paint(props.look));
  return <PaintedImage image={image()} />;
};

export const FishPicture = (props: FishPictureProps) => {
  const [isBroken, setIsBroken] = createSignal(false);
  const address = (): string | undefined => (isBroken() ? undefined : props.painter.locate(props.look));
  return (
    <span class={styles['picture']} data-shadow={props.isShadow} data-pattern={props.look.pattern}>
      <Loading>
        <Show when={address()} fallback={<PaintedFish look={props.look} painter={props.painter} />}>
          {(url) => <img src={url()} alt="" onError={() => setIsBroken(true)} />}
        </Show>
      </Loading>
    </span>
  );
};
