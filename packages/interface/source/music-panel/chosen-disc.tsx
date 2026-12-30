import type { Song } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './music-panel.module.css';
import { SongLines } from './song-lines.tsx';

interface ChosenDiscProps {
  readonly song: Song | undefined;
  readonly isChosen: boolean;
  readonly hasDiscs: boolean;
  readonly isFull: boolean;
  readonly onAdd: () => void;
}

export const ChosenDisc = (props: ChosenDiscProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['footer']} data-size="large">
      <Show
        when={props.isChosen}
        fallback={
          <Show
            when={!props.hasDiscs}
            fallback={<p>{readText('playlist.editor.text.click.song.to.choose.click.again.to.move')}</p>}
          >
            <span class={styles['song']}>
              <strong>{readText('playlist.editor.text.get.more.music')}</strong>
              {readText('playlist.editor.text.you.have.no.songdisks.available')}{' '}
              {readText('playlist.editor.text.you.can.buy.some.from.the.catalogue')}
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
};
