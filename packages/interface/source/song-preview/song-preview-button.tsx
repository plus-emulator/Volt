import type { Song } from '@volt/world';
import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface SongPreviewButtonProps {
  readonly song: Song | undefined;
  readonly music: MusicControls['music'];
}

export const SongPreviewButton = (props: SongPreviewButtonProps) => {
  const readText = useWindowTexts();
  const previewedId = followSource(props.music, ({ preview }) => preview?.songId);
  const isPreviewed = () => previewedId() !== undefined && previewedId() === props.song?.id;
  createEffect(
    () => props.song?.id,
    () => props.music.endPreview,
  );
  const changePreview = (): void => {
    if (isPreviewed()) props.music.endPreview();
    else if (props.song) props.music.startPreview(props.song, performance.now());
  };
  return (
    <PushButton isDisabled={!props.song} onPress={changePreview}>
      {readText(isPreviewed() ? 'playlist.editor.button.preview.stop' : 'play_preview_button')}
    </PushButton>
  );
};
