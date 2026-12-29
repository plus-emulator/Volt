import type { OwnedFurniture } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';
import { SongPreview } from './song-preview.tsx';

interface DiscPreviewProps {
  readonly disc: OwnedFurniture;
  readonly controls: MusicControls;
}

export const DiscPreview = (props: DiscPreviewProps) => {
  const discs = followSource(props.controls.music, (music) => music.discs);
  const songId = () => discs().find(({ discId }) => discId === props.disc.id)?.songId;
  onSettled(props.controls.requestDiscs);
  return <Show when={songId()}>{(id) => <SongPreview songKey={String(id())} controls={props.controls} />}</Show>;
};
