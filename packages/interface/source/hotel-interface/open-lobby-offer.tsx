import { createEffect, createSignal, lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const LobbyOffer = lazy(() => import('../lobby-offer/lobby-offer.tsx'), { export: 'LobbyOffer' });

const WAIT_IN_HOME_ROOM = 90_000;

interface OpenLobbyOfferProps {
  readonly controls: Pick<HotelControls, 'firstVisit' | 'locateImage' | 'navigator' | 'room'>;
}

export const OpenLobbyOffer = (props: OpenLobbyOfferProps) => {
  const { firstVisit, navigator, room } = props.controls;
  const isBeginner = followSource(firstVisit.firstVisit, (source) => source.isBeginner);
  const homeRoomId = followSource(navigator.navigator, (source) => source.homeRoomId);
  const insideRoomId = followSource(room, ({ visit }) => (visit.phase === 'inside' ? visit.roomId : undefined));
  const [isOpen, setIsOpen] = createSignal(false, { ownedWrite: true });
  createEffect(
    () => isBeginner() && insideRoomId() === homeRoomId(),
    (isWaiting) => {
      setIsOpen(false);
      if (!isWaiting) return undefined;
      const timer = setTimeout(() => setIsOpen(true), WAIT_IN_HOME_ROOM);
      return () => clearTimeout(timer);
    },
  );
  return (
    <LoadedPanel when={isOpen()}>
      <LobbyOffer
        locateImage={props.controls.locateImage}
        onAccept={() => navigator.commands.enterSuggestedRoom('predefined_noob_lobby')}
        onClose={() => setIsOpen(false)}
      />
    </LoadedPanel>
  );
};
