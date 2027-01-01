import { CLUB_CENTER_LINK } from '../club-controls.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { NavigatorAlert } from './navigator-alert.tsx';

interface RoomLimitCardProps {
  readonly mostRooms: number;
  readonly controls: Pick<HotelControls, 'links' | 'player'>;
  readonly onClose: () => void;
}

export const RoomLimitCard = (props: RoomLimitCardProps) => {
  const { links, player } = props.controls;
  const readText = useWindowTexts();
  const isClubMember = followSource(player, (source) => source.isClubMember);
  return (
    <NavigatorAlert
      title={readText('navigator.createroom.error')}
      text={readText('navigator.createroom.limitreached', { limit: props.mostRooms })}
      clubLine={isClubMember() ? undefined : readText('navigator.createroom.vippromo')}
      onOpenClub={() => links.follow(CLUB_CENTER_LINK)}
      onClose={props.onClose}
    />
  );
};
