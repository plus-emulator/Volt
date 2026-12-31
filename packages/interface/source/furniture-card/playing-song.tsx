import type { Music } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-card.module.css';

export const PlayingSong = (props: { readonly music: Music }) => {
  loadPanelArt('music');
  const readText = useWindowTexts();
  const song = followSource(props.music, ({ playback, songs }) => songs.get(playback?.songId ?? 0));
  return (
    <div class={styles['song']} aria-live="polite">
      <Show when={song()} fallback={readText('infostand.jukebox.text.not.playing')}>
        {readText('infostand.jukebox.text.now.playing')}
        <strong class={styles['songLine']}>
          <ArtIcon name="music-song" title="" />
          {song()?.title}
        </strong>
        <span class={styles['songLine']}>
          <ArtIcon name="music-composer" title="" />
          {song()?.creator}
        </span>
      </Show>
    </div>
  );
};
