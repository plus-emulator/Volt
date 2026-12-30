import type { NavigatorRefusal } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { NavigatorAlert } from '../navigator-alert/navigator-alert.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface NavigatorRefusalCardProps {
  readonly refusal: NavigatorRefusal;
  readonly navigation: NavigatorControls;
}

export const NavigatorRefusalCard = (props: NavigatorRefusalCardProps) => {
  const { navigator, openClub, player } = props.navigation;
  const readText = useWindowTexts();
  const mostRooms = followSource(navigator, ({ ownRoomLimit }) => ownRoomLimit?.most ?? 0);
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const isRoomLimit = () => props.refusal === 'roomLimit';
  return (
    <NavigatorAlert
      title={readText(isRoomLimit() ? 'navigator.createroom.error' : 'navigator.favouritesfull.title')}
      text={
        isRoomLimit()
          ? readText('navigator.createroom.limitreached', { limit: mostRooms() })
          : readText('navigator.favouritesfull.body')
      }
      offer={isRoomLimit() && !isClubMember() ? readText('navigator.createroom.vippromo') : undefined}
      onOpenOffer={openClub}
      onClose={navigator.forgetRefusal}
    />
  );
};
