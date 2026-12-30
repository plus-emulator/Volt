import type { NavigatorRefusal } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { NavigatorAlert } from '../navigator-alert/navigator-alert.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';

interface NavigatorRefusalCardProps {
  readonly refusal: NavigatorRefusal;
  readonly navigation: NavigatorControls;
}

export const NavigatorRefusalCard = (props: NavigatorRefusalCardProps) => {
  const { navigator, openClub, player } = props.navigation;
  const mostRooms = followSource(navigator, ({ ownRoomLimit }) => ownRoomLimit?.most ?? 0);
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const isRoomLimit = () => props.refusal === 'roomLimit';
  return (
    <NavigatorAlert
      title={isRoomLimit() ? 'No room for more rooms' : 'Favorites full'}
      text={
        isRoomLimit()
          ? `You already have ${mostRooms()} rooms, the most you can have. Delete one first.`
          : 'You already have the most favorites you can have. Remove one first.'
      }
      offer={isRoomLimit() && !isClubMember() ? 'Club members can have more rooms.' : undefined}
      onOpenOffer={openClub}
      onClose={navigator.forgetRefusal}
    />
  );
};
