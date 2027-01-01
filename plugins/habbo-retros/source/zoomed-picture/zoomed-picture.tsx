import { createSignal } from 'solid-js';
import styles from './zoomed-picture.module.css';

interface ZoomedPictureProps {
  readonly url: string | undefined;
  readonly room: number;
  readonly largestFactor: number;
}

const fitPicture = ({ naturalHeight, naturalWidth }: HTMLImageElement, room: number, largestFactor: number) => {
  const fittingFactor = Math.floor(room / Math.max(naturalWidth, naturalHeight));
  const factor = Math.max(1, Math.min(largestFactor, fittingFactor));
  return {
    factor,
    oddWidth: `${(naturalWidth * factor) % 2}px`,
    oddHeight: `${(naturalHeight * factor) % 2}px`,
  };
};

export const ZoomedPicture = (props: ZoomedPictureProps) => {
  const [fit, setFit] = createSignal<ReturnType<typeof fitPicture>>();
  return (
    <img
      class={styles['picture']}
      style={{
        visibility: fit() ? undefined : 'hidden',
        zoom: fit()?.factor,
        'padding-inline-end': fit()?.oddWidth,
        'padding-block-end': fit()?.oddHeight,
      }}
      src={props.url}
      alt=""
      draggable="false"
      onLoad={({ currentTarget }) => setFit(fitPicture(currentTarget, props.room, props.largestFactor))}
    />
  );
};
