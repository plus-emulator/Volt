import type { RoomListing } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import type { CardSpot } from './create-card-spot.ts';
import type { RoomLine } from './list-room-lines.ts';
import { RoomRow } from './room-row.tsx';
import styles from './room-sections.module.css';

interface SectionRoomsProps {
  readonly roomLine: RoomLine;
  readonly rooms: readonly RoomListing[];
  readonly hasEventNames: boolean;
  readonly controls: Pick<HotelControls, 'contributions' | 'locateImage' | 'navigator'>;
  readonly cardSpot: CardSpot;
}

export const SectionRooms = (props: SectionRoomsProps) => {
  const hasButtons = followSource(
    props.controls.contributions.buttons.roomListing,
    ({ entries }) => entries.length > 0,
  );
  const nameRoom = ({ event, name }: RoomListing): string => (props.hasEventNames && event?.name) || name;
  return (
    <div
      class={[styles['line'], styles['rooms']]}
      data-part="section-rooms"
      data-tiles={props.roomLine.section.hasPictures ? '' : undefined}
      data-first={props.roomLine.position === 0 ? '' : undefined}
      data-last={props.roomLine.isLast ? '' : undefined}
      data-striped={props.roomLine.position % 2 === 0 ? '' : undefined}
    >
      <For each={props.rooms} keyed={({ id }) => id}>
        {(listing) => (
          <>
            <RoomRow
              listing={listing()}
              title={nameRoom(listing())}
              hasPicture={props.roomLine.section.hasPictures}
              controls={props.controls}
              cardSpot={props.cardSpot}
            />
            <Show when={hasButtons()}>
              <TargetButtons buttons={props.controls.contributions.buttons.roomListing} target={listing()} />
            </Show>
          </>
        )}
      </For>
    </div>
  );
};
