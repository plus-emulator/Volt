import { onSettled } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { bounce } from '../bounce.ts';
import styles from './news-mark.module.css';

const JUMP_PIXELS = 32;
const BOUNCE_MILLISECONDS = 600;

export const NewsMark = () => {
  let mark: HTMLElement | undefined;
  onSettled(() => {
    if (mark) bounce(mark, JUMP_PIXELS, BOUNCE_MILLISECONDS);
  });
  return (
    <span
      ref={(element) => {
        mark = element;
      }}
      class={styles['mark']}
    >
      <ArtIcon name="friend-news" title="!" />
    </span>
  );
};
