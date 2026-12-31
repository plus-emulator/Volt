import { findFurnitureSource, type HolderReference, nameHolder, type Room } from '@volt/world';
import { createMemo, createSignal, onCleanup } from 'solid-js';
import type { BuildingControls, FurnitureDescriber } from '../building-controls.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import type { RoomPicking } from '../room-picking.ts';
import type { RoomSelection } from '../room-selection.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import { type ChoosableHolder, RoomChooser } from './room-chooser.tsx';

interface FurnitureChooserProps {
  readonly building: BuildingControls;
  readonly picking: RoomPicking;
  readonly room: Room;
  readonly selection: RoomSelection;
  readonly onClose: () => void;
}

const NOBODY = '-';

const listFurniture = (
  { floorFurniture, furnitureOwners, wallFurniture }: Room,
  describe: FurnitureDescriber,
): readonly ChoosableHolder[] => {
  const nameFurniture =
    (kind: 'floor' | 'wall') =>
    ({ id, ownerId, state, typeId }: { id: number; ownerId: number; state: string; typeId: number }) => {
      const holder: HolderReference = { kind, id };
      return {
        id: nameHolder(holder),
        holder,
        name: describe({ kind, typeId, state }).title,
        group: furnitureOwners.findName(ownerId),
      };
    };
  return [...floorFurniture.values().map(nameFurniture('floor')), ...wallFurniture.values().map(nameFurniture('wall'))];
};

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
  const [room, setRoom] = createSignal({ source: props.room }, { ownedWrite: true });
  onCleanup(
    props.room.subscribe(({ kind }) => {
      if (kind === 'furniture' || kind === 'cleared') setRoom({ source: props.room });
    }),
  );
  const holders = createMemo(() => listFurniture(room().source, describer()));
  const owners = createMemo(() => [...new Set(holders().map(({ group }) => group))].toSorted());
  const columns = createMemo(() => listColumns(readText));
  let removeHighlight: (() => void) | undefined;
  onCleanup(() => removeHighlight?.());
  const choose = (holder: HolderReference): void => {
    props.selection.selectHolder(holder);
    removeHighlight?.();
    const { id, kind } = holder;
    removeHighlight = kind === 'avatar' ? undefined : props.picking.highlight([{ kind, id }], 'blue');
  };
  return (
    <RoomChooser
      kind="furniture"
      title={readText('widget.chooser.furni.title')}
      groupTitle={readText('new_furni_chooser.col.owner')}
      everyGroupTitle={readText('new_furni_chooser.owner_selector.default')}
      rules={CHOOSER_RULES}
      columns={columns()}
      groupNames={owners()}
      holders={holders()}
      onChoose={choose}
      onClose={props.onClose}
    />
  );
};
