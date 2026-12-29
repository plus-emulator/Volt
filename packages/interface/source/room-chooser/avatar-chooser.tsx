import type { Avatar, Room } from '@volt/world';
import { followSource } from '../follow-source.ts';
import type { RoomSelection } from '../room-selection.ts';
import { type ChoosableHolder, RoomChooser } from './room-chooser.tsx';

interface AvatarChooserProps {
  readonly room: Room;
  readonly selection: RoomSelection;
  readonly onClose: () => void;
}

const GROUPS: Readonly<Record<Avatar['kind'], string>> = { player: 'Player', pet: 'Pet', bot: 'Bot' };

const listAvatars = ({ avatars }: Room): readonly ChoosableHolder[] =>
  [...avatars.values()].map(({ kind, name, roomIndex }) => ({
    holder: { kind: 'avatar', id: roomIndex },
    name,
    group: GROUPS[kind],
  }));

export const AvatarChooser = (props: AvatarChooserProps) => {
  const holders = followSource(props.room, listAvatars);
  return (
    <RoomChooser
      title="People in this room"
      groupTitle="Kind"
      holders={holders()}
      onChoose={props.selection.selectHolder}
      onClose={props.onClose}
    />
  );
};
