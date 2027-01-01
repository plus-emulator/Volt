import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { NavigatorAlert } from './navigator-alert.tsx';

interface RoomLimitCardProps {
  readonly mostRooms: number;
  readonly controls: HotelControls;
  readonly onClose: () => void;
}

export const RoomLimitCard = (props: RoomLimitCardProps) => {
  const { player } = props.controls;
  const { openClub } = props.controls.navigator;
  const readText = useWindowTexts();
  const isClubMember = followSource(player, (source) => source.isClubMember);
  return (
    <NavigatorAlert
      title={readText('navigator.createroom.error')}
      text={readText('navigator.createroom.limitreached', { limit: props.mostRooms })}
      clubLine={isClubMember() ? undefined : readText('navigator.createroom.vippromo')}
      onOpenClub={openClub}
      onClose={props.onClose}
    />
  );
};
