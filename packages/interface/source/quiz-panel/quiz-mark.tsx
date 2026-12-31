import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';

interface QuizMarkProps {
  readonly url: string | undefined;
  readonly dove: string;
}

export const QuizMark = (props: QuizMarkProps) => (
  <Show when={props.url} fallback={<ArtIcon name={props.dove} title="" />}>
    {(url) => <HotelPicture url={url()} />}
  </Show>
);
