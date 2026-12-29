import type { Song } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './music-panel.module.css';
import { SongLines } from './song-lines.tsx';

interface ChosenDiscProps {
  readonly song: Song | undefined;
  readonly isChosen: boolean;
  readonly hasDiscs: boolean;
  readonly isFull: boolean;
  readonly onAdd: () => void;
}

export const ChosenDisc = (props: ChosenDiscProps) => (
  <div class={styles['footer']} data-size="large">
    <Show
      when={props.isChosen}
      fallback={
        <Show when={!props.hasDiscs} fallback={<p>Choose a disc to put it in the playlist.</p>}>
          <span class={styles['song']}>
            <strong>Get more music</strong>
            You have no discs in your inventory. Buy some in the shop.
          </span>
        </Show>
      }
    >
      <SongLines song={props.song} />
      <PushButton isDisabled={props.isFull} onPress={() => props.onAdd()}>
        Add to playlist
      </PushButton>
    </Show>
  </div>
);
