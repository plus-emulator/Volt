import type { Song } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface SongPreviewButtonProps {
  readonly song: Song;
  readonly music: MusicControls['music'];
  readonly playText: string;
  readonly stopText: string;
}

export const SongPreviewButton = (props: SongPreviewButtonProps) => {
  const previewedId = followSource(props.music, ({ preview }) => preview?.songId);
  createEffect(
    () => props.song.id,
    () => props.music.endPreview,
  );
  return (
    <Show
      when={previewedId() === props.song.id}
      fallback={
        <PushButton onPress={() => props.music.startPreview(props.song, performance.now())}>
          {props.playText}
        </PushButton>
      }
    >
      <PushButton onPress={props.music.endPreview}>{props.stopText}</PushButton>
    </Show>
  );
};
