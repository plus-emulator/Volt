import type { Music } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-card.module.css';
import { SongCredits } from './song-credits.tsx';

export const PlayingSong = (props: { readonly music: Music }) => {
  const readText = useWindowTexts();
  const song = followSource(props.music, ({ playback, songs }) => songs.get(playback?.songId ?? 0));
  return (
    <div class={styles['song']} aria-live="polite">
      {readText(song() ? 'infostand.jukebox.text.now.playing' : 'infostand.jukebox.text.not.playing')}
      <SongCredits song={song()} />
    </div>
  );
};
