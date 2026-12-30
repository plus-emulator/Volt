import type { Avatar, Room } from '@volt/world';
import { followSource } from '../follow-source.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import type { RoomSelection } from '../room-selection.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { type ChoosableHolder, RoomChooser } from './room-chooser.tsx';

interface AvatarChooserProps {
  readonly room: Room;
  readonly selection: RoomSelection;
  readonly onClose: () => void;
}

const GROUP_KEYS = {
  player: 'new_user_chooser.usertype.1',
  pet: 'new_user_chooser.usertype.2',
  bot: 'new_user_chooser.usertype.4',
} as const satisfies Record<Avatar['kind'], string>;

const listAvatars = (avatars: readonly Avatar[], readText: TextReader): readonly ChoosableHolder[] =>
  avatars.map(({ kind, name, roomIndex }) => ({
    holder: { kind: 'avatar', id: roomIndex },
    name,
    group: readText(GROUP_KEYS[kind]),
  }));

const CHOOSER_RULES: WindowRules = {
  size: [290, 357],
  place: [{ end: 10 }, 10],
  margins: [25, 6, 7],
  resize: { height: [270] },
};

export const AvatarChooser = (props: AvatarChooserProps) => {
  const readText = useWindowTexts();
  const avatars = followSource(props.room, (room) => [...room.avatars.values()]);
  return (
    <RoomChooser
      title={readText('widget.chooser.user.title')}
      groupTitle={readText('new_user_chooser.col.type')}
      everyGroupTitle={readText('new_user_chooser.usertype.all')}
      countKey="new_user_chooser.amount_indicator"
      rules={CHOOSER_RULES}
      holders={listAvatars(avatars(), readText)}
      onChoose={props.selection.selectHolder}
      onClose={props.onClose}
    />
  );
};
