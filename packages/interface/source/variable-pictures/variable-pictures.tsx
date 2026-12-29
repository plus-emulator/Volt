import { nameHolder } from '@volt/world';
import { For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import type { RoomControls } from '../room-controls.ts';
import { ShownPicture } from './shown-picture.tsx';
import styles from './variable-pictures.module.css';

export const VariablePictures = (props: Pick<RoomControls, 'selection' | 'view' | 'wiredRoom'>) => {
  const piles = followSource(props.wiredRoom.snapshot.pictures, (pictures) => pictures.piles);
  const locateArt = (name: string): string => `${props.wiredRoom.pictureArtUrl}/${name}.png`;
  const pointedName = (): string | undefined => {
    const holder = props.selection.pointed();
    return holder && nameHolder(holder);
  };
  return (
    <For each={piles()} keyed={({ name }) => name}>
      {(pile) => (
        <FollowingFrame place={placeOnHead} follow={(onMove) => props.view.followHolder(pile().holder, onMove)}>
          <div class={styles['pile']}>
            <For each={pile().pictures} keyed={({ name }) => name}>
              {(shown) => (
                <ShownPicture shown={shown()} isPointedAt={pointedName() === pile().name} locateArt={locateArt} />
              )}
            </For>
          </div>
        </FollowingFrame>
      )}
    </For>
  );
};
