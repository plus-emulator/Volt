import { nameHolder } from '@volt/world';
import { createMemo, createSignal, For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import type { RoomControls } from '../room-controls.ts';
import { keepLeaving, type PlacedPile } from './keep-leaving.ts';
import { PicturePile } from './picture-pile.tsx';

export const VariablePictures = (props: Pick<RoomControls, 'selection' | 'view' | 'wiredRoom'>) => {
  const piles = followSource(props.wiredRoom.snapshot.pictures, (pictures) => pictures.piles);
  const [leftUntil, setLeftUntil] = createSignal(0);
  const placedPiles = createMemo<readonly PlacedPile[]>((before = []) => keepLeaving(before, piles(), leftUntil()));
  const locateArt = (name: string): string => `${props.wiredRoom.pictureArtUrl}/${name}.png`;
  const pointedName = (): string | undefined => {
    const holder = props.selection.pointed();
    return holder && nameHolder(holder);
  };
  return (
    <For each={placedPiles()} keyed={({ name }) => name}>
      {(pile) => (
        <FollowingFrame place={placeOnHead} follow={(onMove) => props.view.followHolder(pile().holder, onMove)}>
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
