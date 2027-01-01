import type { Song } from '@volt/world';
import { Show } from 'solid-js';
import { DiscCommand } from './disc-command.tsx';
import { DiscPicture } from './disc-picture.tsx';
import panelStyles from './music-panel.module.css';
import styles from './playlist-row.module.css';
import { SongLines } from './song-lines.tsx';

interface PlaylistRowProps {
  readonly song: Song | undefined;
  readonly isChosen: boolean;
  readonly isPlayed: boolean;
  readonly onChoose: () => void;
  readonly onRemove: () => void;
}

export const PlaylistRow = (props: PlaylistRowProps) => (
  <div class={styles['row']}>
    <button
      class={[panelStyles['choice'], styles['choice']]}
      type="button"
      aria-pressed={props.isChosen ? 'true' : 'false'}
      aria-current={props.isPlayed ? 'true' : undefined}
      onClick={() => props.onChoose()}
      onDblClick={() => props.onRemove()}
    >
      <Show when={!props.isPlayed} fallback={<span class={styles['notes']} />}>
        <DiscPicture song={props.song} />
      </Show>
      <SongLines song={props.song} />
    </button>
    <Show when={props.isChosen}>
      <span class={styles['command']}>
        <DiscCommand icon="music-take-out" label="Take out" onPress={props.onRemove} />
      </span>
    </Show>
  </div>
);
