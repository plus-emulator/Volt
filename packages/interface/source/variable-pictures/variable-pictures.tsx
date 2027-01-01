import { nameHolder } from '@volt/world';
import { createMemo, createSignal, For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { keepLeaving, type PlacedPile } from './keep-leaving.ts';
import { PicturePile } from './picture-pile.tsx';

interface VariablePicturesProps {
  readonly controls: Pick<HotelControls, 'selection' | 'view' | 'wired' | 'wiredRoom'>;
}

export const VariablePictures = (props: VariablePicturesProps) => {
  const piles = followSource(props.controls.wiredRoom.snapshot.pictures, (pictures) => pictures.piles);
  const [leftUntil, setLeftUntil] = createSignal(0);
  const placedPiles = createMemo<readonly PlacedPile[]>((before = []) => keepLeaving(before, piles(), leftUntil()));
  const locateArt = (name: string): string => `${props.controls.wired.pictureArtUrl}/${name}.png`;
  const pointedName = (): string | undefined => {
    const holder = props.controls.selection.pointed();
    return holder && nameHolder(holder);
  };
  return (
    <For each={placedPiles()} keyed={({ name }) => name}>
      {(pile) => (
        <FollowingFrame
          place={placeOnHead}
          follow={(onMove) => props.controls.view.followHolder(pile().holder, onMove)}
        >
          <PicturePile
            pictures={pile().pictures}
            isPointedAt={pointedName() === pile().name}
            locateArt={locateArt}
            onLeave={(leavingSince) => setLeftUntil((until) => Math.max(until, leavingSince))}
          />
        </FollowingFrame>
      )}
    </For>
  );
};
