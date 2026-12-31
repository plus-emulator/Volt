import type { Song } from '@volt/world';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './music-panel.module.css';
import { SongLines } from './song-lines.tsx';

interface PreviewNoticeProps {
  readonly song: Song | undefined;
  readonly onStop: () => void;
}

export const PreviewNotice = (props: PreviewNoticeProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['notice']} data-kind="preview" aria-live="polite">
      <strong>{readText('playlist.editor.text.preview.playing.for.you')}</strong>
      <SongLines song={props.song} />
      <LookButton look="thick" onPress={props.onStop}>
        {readText('playlist.editor.button.preview.stop')}
      </LookButton>
    </div>
  );
};
