import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { WaitingLobbyOfferProps } from '../lobby-offer/waiting-lobby-offer.tsx';

const WaitingLobbyOffer = lazy(() => import('../lobby-offer/waiting-lobby-offer.tsx'), { export: 'WaitingLobbyOffer' });

interface OpenLobbyOfferProps {
  readonly controls: WaitingLobbyOfferProps['controls'] & Pick<HotelControls, 'firstVisit'>;
}

export const OpenLobbyOffer = (props: OpenLobbyOfferProps) => {
  const isBeginner = followSource(props.controls.firstVisit.firstVisit, (source) => source.isBeginner);
  return (
    <LoadedPanel when={isBeginner()}>
      <WaitingLobbyOffer {...props} />
    </LoadedPanel>
  );
};
