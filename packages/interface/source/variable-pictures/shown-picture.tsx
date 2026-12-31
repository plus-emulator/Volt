import type { ShownPicture as Shown } from '@volt/world';
import { createEffect, createSignal } from 'solid-js';
import { PictureCanvas } from './picture-canvas.tsx';
import styles from './variable-pictures.module.css';

interface ShownPictureProps {
  readonly shown: Shown;
  readonly isPointedAt: boolean;
  readonly locateArt: (name: string) => string;
}

const followNews = (shown: () => Shown) => {
  const [isNews, setIsNews] = createSignal(false);
  createEffect(
    () => shown().shownUntil,
    (shownUntil) => {
      const remaining = shownUntil - performance.now();
      setIsNews(remaining > 0);
      if (remaining <= 0) return undefined;
      const timer = setTimeout(() => setIsNews(false), remaining);
      return () => clearTimeout(timer);
    },
  );
  return isNews;
};

export const ShownPicture = (props: ShownPictureProps) => {
  const isNews = followNews(() => props.shown);
  const picture = () => props.shown.picture;
  const isShown = (): boolean =>
    picture().moment === 'always' || isNews() || (picture().isShownWhenPointedAt && props.isPointedAt);
  return (
    <div class={[styles['picture'], !isShown() && styles['hidden']]}>
      <PictureCanvas shown={props.shown} locateArt={props.locateArt} />
    </div>
  );
};
