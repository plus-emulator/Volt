import type { Music } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { describePlayingSong } from '../music-panel/describe-playing-song.ts';
import styles from './furniture-card.module.css';

export const PlayingSong = (props: { readonly music: Music }) => {
  const description = followSource(props.music, describePlayingSong);
  return <p class={styles['fact']}>{description()}</p>;
};
