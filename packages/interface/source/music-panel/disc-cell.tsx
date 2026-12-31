import type { Music, Song } from '@volt/world';
import { Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './disc-cell.module.css';
import { DiscCommand } from './disc-command.tsx';
import { DiscPicture } from './disc-picture.tsx';

interface DiscCellProps {
  readonly song: Song | undefined;
  readonly music: Music;
  readonly isChosen: boolean;
  readonly isPreviewed: boolean;
  readonly onChoose: () => void;
  readonly onAdd: () => void;
}

export const DiscCell = (props: DiscCellProps) => {
  const readText = useWindowTexts();
  const title = () => props.song?.title ?? '';
  const changePreview = (): void => {
    if (props.isPreviewed) props.music.endPreview();
    else if (props.song) props.music.startPreview(props.song, performance.now());
  };
  return (
    <div class={styles['cell']}>
      <button
        class={styles['choice']}
        type="button"
        title={title()}
        aria-pressed={props.isChosen ? 'true' : 'false'}
        onClick={() => props.onChoose()}
        onDblClick={() => props.onAdd()}
      >
        <DiscPicture isLarge song={props.song} />
        <span class={styles['title']}>{title()}</span>
      </button>
      <Show when={props.isChosen}>
        <span class={styles['commands']}>
          <DiscCommand
            icon={props.isPreviewed ? 'music-pause' : 'music-play'}
            label={readText(props.isPreviewed ? 'playlist.editor.button.preview.stop' : 'play_preview')}
            isDisabled={!props.song}
            onPress={changePreview}
          />
          <DiscCommand icon="music-add" label="Add to playlist" onPress={props.onAdd} />
        </span>
      </Show>
    </div>
  );
};
