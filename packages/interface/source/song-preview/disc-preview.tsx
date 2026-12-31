import type { OwnedFurniture } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { SongPreviewButton } from './song-preview-button.tsx';
import styles from './song-preview.module.css';

interface DiscPreviewProps {
  readonly disc: OwnedFurniture;
  readonly controls: MusicControls;
}

export const DiscPreview = (props: DiscPreviewProps) => {
  const readText = useWindowTexts();
  const { music } = props.controls;
  const song = followSource(music, ({ discs, songs }) =>
    songs.get(discs.find(({ discId }) => discId === props.disc.id)?.songId ?? 0),
  );
  const description = () => readText('songdisc.info', { name: song()?.title ?? '', author: song()?.creator ?? '' });
  onSettled(props.controls.requestDiscs);
  return (
    <Show when={song()}>
      <div class={styles['disc']}>
        <span class={styles['description']} title={description()}>
          {description()}
        </span>
        <SongPreviewButton song={song()} music={music} />
      </div>
    </Show>
  );
};
