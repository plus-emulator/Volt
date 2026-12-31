import type { Song } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './furniture-card.module.css';

export const SongCredits = (props: { readonly song: Song | undefined }) => {
  loadPanelArt('music');
  return (
    <>
      <strong class={styles['songLine']}>
        <ArtIcon name="music-song" title="" />
        {props.song?.title}
      </strong>
      <span class={styles['songLine']}>
        <ArtIcon name="music-composer" title="" />
        {props.song?.creator}
      </span>
    </>
  );
};
