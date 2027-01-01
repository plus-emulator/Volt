import type { Song } from '@volt/world';
import { Show } from 'solid-js';
import type { SongPreviewer } from '../music-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './disc-cell.module.css';
import { DiscCommand } from './disc-command.tsx';
import { DiscPicture } from './disc-picture.tsx';
import panelStyles from './music-panel.module.css';

interface DiscCellProps {
  readonly song: Song | undefined;
  readonly previewer: SongPreviewer;
  readonly isChosen: boolean;
  readonly preview: SongPreviewer['preview'];
  readonly onChoose: () => void;
  readonly onAdd: () => void;
}

export const DiscCell = (props: DiscCellProps) => {
  const readText = useWindowTexts();
  const title = () => props.song?.title ?? '';
  const previewIcon = () => {
    if (!props.preview) return 'music-play';
    return props.preview.hasBegun ? 'music-pause' : 'music-load';
  };
  const changePreview = (): void => {
    if (props.preview) props.previewer.end();
    else if (props.song) props.previewer.start(props.song);
  };
  return (
    <div class={styles['cell']}>
      <button
        class={[panelStyles['choice'], styles['choice']]}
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
            icon={previewIcon()}
            label={readText(props.preview ? 'playlist.editor.button.preview.stop' : 'play_preview')}
            isDisabled={!props.song}
            onPress={changePreview}
          />
          <DiscCommand icon="music-add" label="Add to playlist" onPress={props.onAdd} />
        </span>
      </Show>
    </div>
  );
};
