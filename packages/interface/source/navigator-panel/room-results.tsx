import { createSignal, onCleanup, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { RunningSearch } from './follow-room-search.ts';
import { countTiles } from './list-room-lines.ts';
import styles from './navigator-panel.module.css';
import { RoomSections } from './room-sections.tsx';

interface RoomResultsProps {
  readonly controls: Pick<
    HotelControls,
    'campaigns' | 'contributions' | 'groups' | 'locateImage' | 'navigator' | 'player' | 'profile'
  >;
  readonly running: RunningSearch;
}

export const RoomResults = (props: RoomResultsProps) => {
  const [tileCount, setTileCount] = createSignal(1);
  const observer = new ResizeObserver(([measured]) => {
    if (measured) setTileCount(countTiles(measured.contentRect.width));
  });
  onCleanup(() => observer.disconnect());
  return (
    <div
      ref={(results) => observer.observe(results)}
      class={styles['results']}
      aria-busy={props.running.isBusy() ? 'true' : 'false'}
    >
      <Show when={props.running.foundRooms()}>
        {(shownRooms) => <RoomSections found={shownRooms()} tileCount={tileCount()} controls={props.controls} />}
      </Show>
    </div>
  );
};
