import { type Avatar, nameHolder, type Room } from '@volt/world';
import { createMemo } from 'solid-js';
import { followHolders } from '../follow-holders.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import type { RoomSelection } from '../room-selection.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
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

const listColumns = (readText: TextReader): readonly WiredColumn<ChoosableHolder>[] => [
  {
    title: readText('new_user_chooser.col.name'),
    share: 0.65,
    alignment: 'start',
    read: ({ name }) => ({ text: name }),
  },
  {
    title: readText('new_user_chooser.col.type'),
    share: 0.35,
    alignment: 'start',
    read: ({ group }) => ({ text: group }),
  },
];

const CHOOSER_RULES: WindowRules = {
  size: [290, 357],
  place: [{ end: 10 }, 10],
  margins: [25, 6, 7],
  resize: { height: [270] },
};

export const AvatarChooser = (props: AvatarChooserProps) => {
  const readText = useWindowTexts();
  const avatars = followHolders(props.room, {
    kind: 'avatar',
    find: ({ id }) => props.room.avatars.get(id),
    isSame: (avatar, former) => avatar.kind === former.kind && avatar.name === former.name,
  });
  const holders = createMemo(() =>
    avatars().map(({ kind, name, roomIndex }): ChoosableHolder => {
      const holder = { kind: 'avatar', id: roomIndex } as const;
      return { id: nameHolder(holder), holder, name, group: readText(GROUP_KEYS[kind]) };
    }),
  );
  const columns = createMemo(() => listColumns(readText));
  const groups = createMemo(() => Object.values(GROUP_KEYS).map((key) => readText(key)));
  return (
    <RoomChooser
      kind="avatars"
      title={readText('widget.chooser.user.title')}
      groupTitle={readText('new_user_chooser.col.type')}
      everyGroupTitle={readText('new_user_chooser.usertype.all')}
      rules={CHOOSER_RULES}
      columns={columns()}
      groupNames={groups()}
      holders={holders()}
      onChoose={props.selection.selectHolder}
      onClose={props.onClose}
    />
  );
};
