import type { RoomListing, RoomSection } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import type { CardSpot } from './create-card-spot.ts';
import { RoomRow } from './room-row.tsx';
import styles from './room-sections.module.css';

interface SectionRoomsProps {
  readonly section: RoomSection;
  readonly hasPictures: boolean;
  readonly hasEventNames: boolean;
  readonly controls: NavigatorControls;
  readonly cardSpot: CardSpot;
}

export const SectionRooms = (props: SectionRoomsProps) => {
  const hasButtons = followSource(props.controls.buttons, ({ entries }) => entries.length > 0);
  const nameRoom = ({ event, name }: RoomListing): string => (props.hasEventNames && event?.name) || name;
  return (
    <ul class={styles['rooms']} data-tiles={props.hasPictures ? '' : undefined}>
      <For each={props.section.rooms} keyed={({ id }) => id}>
        {(listing) => (
          <li class={styles['room']}>
            <RoomRow
              listing={listing()}
              title={nameRoom(listing())}
              hasPicture={props.hasPictures}
              controls={props.controls}
              cardSpot={props.cardSpot}
            />
            <Show when={hasButtons()}>
              <TargetButtons buttons={props.controls.buttons} target={listing()} />
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
};
