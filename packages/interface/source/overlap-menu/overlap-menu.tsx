import type { HolderReference } from '@volt/world';
import { createEffect, createMemo, createSignal } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { hasSameItems } from '../has-same-items.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { RoomPicking } from '../room-picking.ts';
import type { Overlap, RoomSelection } from '../room-selection.ts';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { OverlapRow, type OverlapRowSources } from './overlap-row.tsx';
import styles from './overlap-menu.module.css';
import { placeOverlapMenu, ROW_GAP, ROW_STEP } from './place-overlap-menu.ts';

interface OverlapMenuProps extends OverlapRowSources {
  readonly building: BuildingControls;
  readonly overlap: Overlap;
  readonly picking: RoomPicking;
  readonly selection: RoomSelection;
}

export const OverlapMenu = (props: OverlapMenuProps) => {
  loadPanelArt('furniture-card');
  const [pointed, setPointed] = createSignal<HolderReference | undefined>();
  const isPlayer = ({ id, kind }: HolderReference): boolean =>
    kind === 'avatar' && props.room.avatars.get(id)?.kind === 'player';
  createEffect(
    pointed,
    (holder) => holder && props.picking.highlight([holder], isPlayer(holder) ? 'pointedPlayer' : 'pointed'),
  );
  const present = followSource(props.room, (room) =>
    props.overlap.holders.filter(({ id, kind }) =>
      kind === 'avatar' ? room.avatars.has(id) : room.findFurniture({ id, kind }) !== undefined,
    ),
  );
  const holders = createMemo(present, { equals: hasSameItems });
  const place = () =>
    placeOverlapMenu({ ...props.overlap, holders: holders() }, { width: innerWidth, height: innerHeight });
  const choose = (holder: HolderReference): void => {
    props.selection.chooseHolder(holder);
    props.selection.closeOverlap();
  };
  return (
    <nav
      class={styles['menu']}
      aria-label="Avatars and furniture here"
      style={{ translate: `${place().x}px ${place().y}px`, 'block-size': `${place().height + ROW_GAP}px` }}
      onPointerLeave={() => setPointed(undefined)}
    >
      <VirtualList count={holders().length} firstPosition={0} likelyRowHeight={ROW_STEP} isLastRowOwn={false}>
        {(position) => <OverlapRow {...props} holder={holders()[position]} onPoint={setPointed} onChoose={choose} />}
      </VirtualList>
    </nav>
  );
};
