import { Show } from 'solid-js';
import { BreedingRequests } from '../breeding-requests/breeding-requests.tsx';
import { BreedingResult } from '../breeding-result/breeding-result.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { NestBreeding } from '../nest-breeding/nest-breeding.tsx';
import { RoomCategoryPanel } from '../room-category-panel/room-category-panel.tsx';

export const RoomQuestions = (props: { readonly controls: HotelControls }) => {
  const { companions, ownership, room } = props.controls;
  const content = followSource(companions.breeding, (source) => source.content);
  const currentRoomId = followSource(room, (source) => source.visit.roomId);
  const wantedRoomId = followSource(ownership.ownership, (source) => source.uncategorizedRoomId);
  return (
    <>
      <Show when={content().request !== undefined || content().awaited !== undefined || content().isCancelled}>
        <BreedingRequests controls={props.controls} />
      </Show>
      <NestBreeding controls={props.controls} />
      <Show when={content().bredSeeds}>{(seeds) => <BreedingResult seeds={seeds()} controls={props.controls} />}</Show>
      <Show when={wantedRoomId() === currentRoomId() ? wantedRoomId() : undefined}>
        {(roomId) => <RoomCategoryPanel roomId={roomId()} controls={props.controls} />}
      </Show>
    </>
  );
};
