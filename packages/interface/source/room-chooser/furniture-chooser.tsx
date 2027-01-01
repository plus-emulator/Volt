import {
  findFurnitureSource,
  type FloorFurniture,
  type FurnitureReference,
  type HolderReference,
  nameHolder,
  type Room,
  type WallFurniture,
} from '@volt/world';
import { createMemo } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followHolders } from '../follow-holders.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import type { RoomSelection } from '../room-selection.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import { type ChoosableHolder, RoomChooser } from './room-chooser.tsx';

interface FurnitureChooserProps {
  readonly building: BuildingControls;
  readonly room: Room;
  readonly selection: RoomSelection;
  readonly onClose: () => void;
}

const NOBODY = '-';
const SOURCE_KEYS = { warehouse: 'builder.catalog.title', wired: 'temp.catalog.title' } as const;

interface ListedFurniture {
  readonly holder: FurnitureReference;
  readonly furniture: FloorFurniture | WallFurniture;
}

const findFurniture = (room: Room, { id, kind }: HolderReference): ListedFurniture | undefined => {
  if (kind === 'avatar') return undefined;
  const holder = { id, kind };
  const furniture = room.findFurniture(holder);
  return furniture && { holder, furniture };
};

const isSameFurniture = ({ furniture, holder }: ListedFurniture, former: ListedFurniture): boolean =>
  furniture.typeId === former.furniture.typeId &&
  furniture.ownerId === former.furniture.ownerId &&
  (holder.kind === 'floor' || furniture.state === former.furniture.state);

const nameOwner = ({ group, holder }: ChoosableHolder): string =>
  findFurnitureSource(holder.id) === 'player' ? group : NOBODY;

const listColumns = (readText: TextReader): readonly WiredColumn<ChoosableHolder>[] => [
  {
    title: readText('new_furni_chooser.col.name'),
    share: 0.5,
    alignment: 'start',
    read: ({ name }) => ({ text: name }),
  },
  {
    title: readText('new_furni_chooser.col.owner'),
    share: 0.25,
    alignment: 'start',
    read: (entry) => ({ text: nameOwner(entry) }),
  },
  {
    title: readText('new_furni_chooser.col.id'),
    share: 0.25,
    alignment: 'start',
    read: ({ holder }) => ({ text: `${holder.id}` }),
  },
];

const CHOOSER_RULES: WindowRules = {
  size: [413, 354],
  place: [{ end: 10 }, 10],
  margins: [25, 6, 7],
  resize: { height: [270] },
};

export const FurnitureChooser = (props: FurnitureChooserProps) => {
  const readText = useWindowTexts();
  const describer = createMemo(() => props.building.loadDescriber());
  const furniture = followHolders(props.room, {
    kind: 'furniture',
    find: (holder) => findFurniture(props.room, holder),
    isSame: isSameFurniture,
  });
  const holders = createMemo(() =>
    furniture().map(({ furniture: { id, ownerId, state, typeId }, holder }): ChoosableHolder => {
      const source = findFurnitureSource(id);
      return {
        id: nameHolder(holder),
        holder,
        name: describer()({ kind: holder.kind, typeId, state }).title,
        group: source === 'player' ? props.room.furnitureOwners.findName(ownerId) : readText(SOURCE_KEYS[source]),
      };
    }),
  );
  const columns = createMemo(() => listColumns(readText));
  return (
    <RoomChooser
      kind="furniture"
      title={readText('widget.chooser.furni.title')}
      groupTitle={readText('new_furni_chooser.col.owner')}
      everyGroupTitle={readText('new_furni_chooser.owner_selector.default')}
      rules={CHOOSER_RULES}
      columns={columns()}
      holders={holders()}
      onChoose={props.selection.chooseHolder}
      onClose={props.onClose}
    />
  );
};
