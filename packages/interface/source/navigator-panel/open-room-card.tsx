import type { FoundRooms } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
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

const SHOWN_SECONDS = 4;
const IN_USE = ':hover, :has(:focus-visible)';
const IS_TOUCH = matchMedia('(pointer: coarse)').matches;

export const OpenRoomCard = (props: OpenRoomCardProps) => {
  const readText = useWindowTexts();
  let card: HTMLElement | undefined;
  const close = (): void => card?.hidePopover();
  createEffect(() => props.found, close);
  createEffect(
    () => props.spot.isOpen() && props.spot.listing(),
    (listing) => {
      if (!listing || IS_TOUCH) return undefined;
      let secondsLeft = SHOWN_SECONDS;
      const timer = setInterval(() => {
        secondsLeft -= 1;
        if (secondsLeft <= 0 && !card?.matches(IN_USE)) close();
      }, MILLISECONDS_PER_SECOND);
      return () => clearInterval(timer);
    },
  );
  return (
    <dialog
      ref={(element) => {
        card = element;
      }}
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
