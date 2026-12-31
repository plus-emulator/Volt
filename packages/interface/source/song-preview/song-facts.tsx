import type { Song } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import type { MusicControls } from '../music-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { SECONDS_PER_MINUTE, writeClockPart } from '../write-duration.ts';
import { findSong } from './find-song.ts';
import styles from './song-preview.module.css';

interface SongFactsProps {
  readonly songKey: string;
  readonly music: MusicControls['music'];
}

const measureSong = (milliseconds: number) => {
  const seconds = Math.floor(milliseconds / MILLISECONDS_PER_SECOND);
  return { min: Math.floor(seconds / SECONDS_PER_MINUTE), sec: writeClockPart(seconds % SECONDS_PER_MINUTE) };
};

const describeSong = ({ creator, title }: Song) => ({ name: title, author: creator });

export const SongFacts = (props: SongFactsProps) => {
  const readText = useWindowTexts();
  const songs = followSource(props.music, (source) => source.songs);
  return (
    <Show when={findSong(songs(), props.songKey)} keyed>
      {(song) => (
        <span class={styles['facts']}>
          <span>{readText('songdisc.info', describeSong(song))}</span>
          <span>{readText('catalog.song.length', measureSong(song.milliseconds))}</span>
        </span>
      )}
    </Show>
  );
};
