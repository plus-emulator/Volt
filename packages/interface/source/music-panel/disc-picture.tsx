import type { Song } from '@volt/world';
import { createMemo } from 'solid-js';
import styles from './disc-picture.module.css';

interface DiscPictureProps {
  readonly song: Song | undefined;
  readonly isLarge?: boolean;
}

const CHANNEL_COUNT = 3;
const DARKEST_TINT = 130;
const TINT_RANGE = 100;
const LETTER_WEIGHT = 37;

const tintDisc = (arrangement: string): string => {
  const sums = Array.from({ length: CHANNEL_COUNT }, () => 0);
  for (let position = 0; position < arrangement.length; position += 1) {
    const channel = position % CHANNEL_COUNT;
    sums[channel] = (sums[channel] ?? 0) + arrangement.charCodeAt(position) * LETTER_WEIGHT;
  }
  return `rgb(${sums.map((sum) => (sum % TINT_RANGE) + DARKEST_TINT).join(' ')})`;
};

export const DiscPicture = (props: DiscPictureProps) => {
  const tint = createMemo(() => (props.song ? tintDisc(props.song.arrangement) : undefined));
  return (
    <span
      class={styles['disc']}
      data-size={props.isLarge ? 'large' : undefined}
      style={{ 'background-color': tint() }}
    />
  );
};
