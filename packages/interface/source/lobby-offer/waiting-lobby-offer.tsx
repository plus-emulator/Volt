import { createEffect, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LobbyOffer } from './lobby-offer.tsx';

const WAIT_IN_HOME_ROOM = 90_000;

export interface WaitingLobbyOfferProps {
  readonly controls: Pick<HotelControls, 'locateImage' | 'navigator' | 'room'>;
}

export const WaitingLobbyOffer = (props: WaitingLobbyOfferProps) => {
  const { navigator, room } = props.controls;
  const homeRoomId = followSource(navigator.navigator, (source) => source.homeRoomId);
  const insideRoomId = followSource(room, ({ visit }) => (visit.phase === 'inside' ? visit.roomId : undefined));
  const [isOpen, setIsOpen] = createSignal(false, { ownedWrite: true });
  createEffect(
    () => insideRoomId() === homeRoomId(),
    (isWaiting) => {
      setIsOpen(false);
      if (!isWaiting) return undefined;
      const timer = setTimeout(() => setIsOpen(true), WAIT_IN_HOME_ROOM);
      return () => clearTimeout(timer);
    },
  );
  return (
    <Show when={isOpen()}>
      <LobbyOffer
        locateImage={props.controls.locateImage}
        onAccept={() => navigator.commands.enterSuggestedRoom('predefined_noob_lobby')}
        onClose={() => setIsOpen(false)}
      />
    </Show>
  );
};
