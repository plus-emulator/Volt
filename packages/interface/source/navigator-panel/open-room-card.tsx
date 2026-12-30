import type { FoundRooms } from '@volt/world';
import { createEffect, createSignal, Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { RoomCard } from '../room-card/room-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { CardSpot } from './create-card-spot.ts';
import styles from './open-room-card.module.css';

interface OpenRoomCardProps {
  readonly spot: CardSpot;
  readonly found: FoundRooms;
  readonly controls: NavigatorControls;
}

export const ROOM_CARD_ID = 'room-card';

export const OpenRoomCard = (props: OpenRoomCardProps) => {
  const readText = useWindowTexts();
  const [card, setCard] = createSignal<HTMLElement>();
  const close = (): void => card()?.hidePopover();
  createEffect(
    () => props.found,
    () => card()?.hidePopover(),
  );
  return (
    <dialog
      ref={setCard}
      id={ROOM_CARD_ID}
      class={styles['place']}
      popover="auto"
      aria-label={readText('navigator.room.info.popup.title')}
      onToggle={(event) => props.spot.noteOpen(event.newState === 'open')}
    >
      <Show when={props.spot.listing()}>
        {(listing) => <RoomCard listing={listing()} controls={props.controls} onClose={close} />}
      </Show>
    </dialog>
  );
};
