import type { ShownPicture as Shown } from '@volt/world';
import { createEffect, createMemo, createSignal } from 'solid-js';
import type { PlacedPicture } from './keep-leaving.ts';
import { PictureCanvas } from './picture-canvas.tsx';
import styles from './variable-pictures.module.css';

interface ShownPictureProps {
  readonly shown: PlacedPicture;
  readonly below: number;
  readonly isPointedAt: boolean;
  readonly locateArt: (name: string) => string;
  readonly onChangeHeight: (height: number | undefined) => void;
  readonly onLeave: (leavingSince: number) => void;
}

const FADE_MILLISECONDS = 350;

const followNews = (shown: () => Shown) => {
  const [readAt, setReadAt] = createSignal(0);
  createEffect(
    () => shown().shownUntil,
    (shownUntil) => {
      const remaining = shownUntil - performance.now();
      if (remaining <= 0) return undefined;
      const timer = setTimeout(() => setReadAt(shownUntil), remaining);
      return () => clearTimeout(timer);
    },
  );
  return createMemo(() => shown().shownUntil > Math.max(readAt(), performance.now()));
};

export const ShownPicture = (props: ShownPictureProps) => {
  const isNews = followNews(() => props.shown);
  const [height, setHeight] = createSignal(0);
  const picture = () => props.shown.picture;
  const isShown = createMemo(
    (): boolean =>
      props.shown.leavingSince === undefined &&
      (picture().moment === 'always' || isNews() || (picture().isShownWhenPointedAt && props.isPointedAt)),
  );
  createEffect(
    () => (isShown() ? height() : undefined),
    (shownHeight) => {
      props.onChangeHeight(shownHeight);
    },
  );
  createEffect(
    () => props.shown.leavingSince,
    (leavingSince) => {
      if (leavingSince === undefined) return undefined;
      const timer = setTimeout(() => props.onLeave(leavingSince), FADE_MILLISECONDS);
      return () => clearTimeout(timer);
    },
  );
  return (
    <div
      class={[styles['picture'], !(isShown() && height() > 0) && styles['hidden']]}
      style={{ '--below': props.below }}
    >
      <PictureCanvas
        shown={props.shown}
        isSeen={isShown()}
        locateArt={props.locateArt}
        onPaint={(size) => setHeight(size.height)}
      />
    </div>
  );
};
