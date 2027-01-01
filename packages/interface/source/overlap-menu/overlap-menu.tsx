import type { HolderReference } from '@volt/world';
import { createEffect, createMemo, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { hasSameItems } from '../has-same-items.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { Overlap } from '../room-selection.ts';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { OverlapRow } from './overlap-row.tsx';
import styles from './overlap-menu.module.css';
import { placeOverlapMenu, ROW_GAP, ROW_STEP } from './place-overlap-menu.ts';

interface OverlapMenuProps {
  readonly controls: Pick<HotelControls, 'building' | 'picking' | 'room' | 'selection'>;
  readonly overlap: Overlap;
}

export const OverlapMenu = (props: OverlapMenuProps) => {
  loadPanelArt('furniture-card');
  const [pointed, setPointed] = createSignal<HolderReference | undefined>();
  const isPlayer = ({ id, kind }: HolderReference): boolean =>
    kind === 'avatar' && props.controls.room.avatars.get(id)?.kind === 'player';
  createEffect(
    pointed,
    (holder) => holder && props.controls.picking.highlight([holder], isPlayer(holder) ? 'pointedPlayer' : 'pointed'),
  );
  const present = followSource(props.controls.room, (room) =>
    props.overlap.holders.filter(({ id, kind }) =>
      kind === 'avatar' ? room.avatars.has(id) : room.findFurniture({ id, kind }) !== undefined,
    ),
  );
  const holders = createMemo(present, { equals: hasSameItems });
  const place = () =>
    placeOverlapMenu({ ...props.overlap, holders: holders() }, { width: innerWidth, height: innerHeight });
  const choose = (holder: HolderReference): void => {
    props.controls.selection.chooseHolder(holder);
    props.controls.selection.closeOverlap();
  };
  return (
    <nav
      class={styles['menu']}
      aria-label="Avatars and furniture here"
      style={{ translate: `${place().x}px ${place().y}px`, 'block-size': `${place().height + ROW_GAP}px` }}
      onPointerLeave={() => setPointed(undefined)}
    >
      <VirtualList count={holders().length} likelyRowHeight={ROW_STEP}>
        {(position) => (
          <OverlapRow controls={props.controls} holder={holders()[position]} onPoint={setPointed} onChoose={choose} />
        )}
      </VirtualList>
    </nav>
  );
};
