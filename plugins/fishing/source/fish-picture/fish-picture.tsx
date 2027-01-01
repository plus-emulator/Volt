import { PaintedImage } from '@volt/plugin-api';
import { createMemo, createSignal, Loading, Show } from 'solid-js';
import { type FishFrame, type FishLook, type FishPainter, hasRoomToDouble } from '../fish-painter.ts';
import styles from './fish-picture.module.css';

interface FishPictureProps {
  readonly look: FishLook;
  readonly painter: FishPainter;
  readonly frame: FishFrame;
  readonly isShadow?: boolean;
}

const PaintedFish = (props: Omit<FishPictureProps, 'isShadow'>) => {
  const painting = createMemo(() => props.painter.paint(props.look, props.frame));
  return (
    <span
      class={styles['fitted']}
      style={{ '--frame': painting().isDrawn ? 'none' : `${props.frame.size}px` }}
      data-doubled={hasRoomToDouble(props.frame, painting().picture) ? '' : undefined}
    >
      <PaintedImage image={painting().picture} />
    </span>
  );
};

export const FishPicture = (props: FishPictureProps) => {
  const [isBroken, setIsBroken] = createSignal(false);
  const [isDoubled, setIsDoubled] = createSignal(false);
  const address = (): string | undefined => (isBroken() ? undefined : props.painter.locate(props.look));
  const measure = ({ naturalHeight: height, naturalWidth: width }: HTMLImageElement): void => {
    setIsDoubled(hasRoomToDouble(props.frame, { height, width }));
  };
  return (
    <span class={styles['picture']} data-shadow={props.isShadow} data-pattern={props.look.pattern}>
      <Loading>
        <Show when={address()} fallback={<PaintedFish {...props} />}>
          {(url) => (
            <span
              class={styles['fitted']}
              style={{ '--frame': `${props.frame.size}px` }}
              data-doubled={isDoubled() ? '' : undefined}
            >
              <img
                src={url()}
                alt=""
                onLoad={({ currentTarget }) => measure(currentTarget)}
                onError={() => setIsBroken(true)}
              />
            </span>
          )}
        </Show>
      </Loading>
    </span>
  );
};
