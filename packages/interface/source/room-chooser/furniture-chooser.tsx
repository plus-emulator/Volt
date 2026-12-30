import type { HolderReference, Room } from '@volt/world';
import { createMemo, createSignal, onCleanup } from 'solid-js';
import type { BuildingControls, FurnitureDescriber } from '../building-controls.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import type { RoomPicking } from '../room-picking.ts';
import type { RoomSelection } from '../room-selection.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { type ChoosableHolder, RoomChooser } from './room-chooser.tsx';

interface FurnitureChooserProps {
  readonly building: BuildingControls;
  readonly picking: RoomPicking;
  readonly room: Room;
  readonly selection: RoomSelection;
  readonly onClose: () => void;
}

const listFurniture = (
  { floorFurniture, furnitureOwners, wallFurniture }: Room,
  describe: FurnitureDescriber,
): readonly ChoosableHolder[] => {
  const nameFurniture =
    (kind: 'floor' | 'wall') =>
    ({ id, ownerId, state, typeId }: { id: number; ownerId: number; state: string; typeId: number }) => ({
      holder: { kind, id },
      name: describe({ kind, typeId, state }).title,
      group: furnitureOwners.findName(ownerId),
    });
  return [...floorFurniture.values().map(nameFurniture('floor')), ...wallFurniture.values().map(nameFurniture('wall'))];
};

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
      title={readText('widget.chooser.furni.title')}
      groupTitle={readText('new_furni_chooser.col.owner')}
      everyGroupTitle={readText('new_furni_chooser.owner_selector.default')}
      countKey="new_furni_chooser.amount_indicator"
      rules={CHOOSER_RULES}
      holders={holders()}
      onChoose={choose}
      onClose={props.onClose}
    />
  );
};
