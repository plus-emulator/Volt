import type { Music } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-card.module.css';

export const PlayingSong = (props: { readonly music: Music }) => {
  const readText = useWindowTexts();
  const song = followSource(props.music, ({ playback, songs }) => songs.get(playback?.songId ?? 0));
  return (
    <p class={styles['fact']}>
      <Show when={song()} fallback={readText('infostand.jukebox.text.not.playing')}>
        {(playing) =>
          readText('soundmachine.notification.playing', {
            songname: playing().title,
            songauthor: playing().creator,
          })
        }
      </Show>
    </p>
  );
};
