import type { Song } from '@volt/world';
import { Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SongPreviewButton } from '../song-preview/song-preview-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './music-panel.module.css';
import { SongLines } from './song-lines.tsx';

interface ChosenDiscProps {
  readonly discId: number | undefined;
  readonly song: Song | undefined;
  readonly music: MusicControls['music'];
  readonly hasDiscs: boolean;
  readonly isFull: boolean;
  readonly onAdd: (discId: number) => void;
}

export const ChosenDisc = (props: ChosenDiscProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['footer']} data-size="large">
      <Show
        when={props.discId}
        keyed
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
        {(discId) => (
          <>
            <SongLines song={props.song} />
            <ButtonRow>
              <Show when={props.song}>
                {(song) => (
                  <SongPreviewButton
                    song={song()}
                    music={props.music}
                    playText={readText('play_preview')}
                    stopText={readText('playlist.editor.button.preview.stop')}
                  />
                )}
              </Show>
              <PushButton isDisabled={props.isFull} onPress={() => props.onAdd(discId)}>
                Add to playlist
              </PushButton>
            </ButtonRow>
          </>
        )}
      </Show>
    </div>
  );
};
