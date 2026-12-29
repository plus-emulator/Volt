import type { ShownPicture } from '@volt/world';
import { readFilledPart, readRange } from './picture-look.ts';
import styles from './variable-pictures.module.css';

interface PictureHeartsProps {
  readonly shown: ShownPicture;
  readonly locateArt: (name: string) => string;
}

const LARGE = 3;
const MOST_ROWS = 20;

const countHearts = (shown: ShownPicture, heartsInRow: number): number => {
  const [lowest, highest] = readRange(shown);
  return Math.max(0, Math.min(Number(shown.value - lowest), Number(highest - lowest), heartsInRow * MOST_ROWS));
};

export const PictureHearts = (props: PictureHeartsProps) => {
  const heartsInRow = () => (props.shown.picture.size === LARGE ? 5 : 3);
  const count = () => countHearts(props.shown, heartsInRow());
  return (
    <div class={styles['hearts']} style={{ '--art': `url(${props.locateArt('stacked_health_points_background')})` }}>
      <div class={styles['heartRows']} style={{ '--columns': count() % heartsInRow(), '--rows': 1 }} />
      <div
        class={styles['heartRows']}
        style={{ '--columns': heartsInRow(), '--rows': Math.floor(count() / heartsInRow()) }}
      />
    </div>
  );
};

export const PictureHeart = (props: PictureHeartsProps) => (
  <div
    class={styles['heart']}
    style={{
      '--art': `url(${props.locateArt('masked_heart_fill_background')})`,
      '--shape': `url(${props.locateArt('masked_heart_fill_bar')})`,
      '--filled': readFilledPart(props.shown),
    }}
  />
);
