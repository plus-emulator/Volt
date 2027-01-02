import { createSignal, lazy } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { Landmark } from '../landmarks.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import styles from './room-tools.module.css';

const VisitedRooms = lazy(() => import('./visited-rooms.tsx'), { export: 'VisitedRooms' });

interface TrailRowProps {
  readonly controls: Pick<NavigatorControls, 'enterRoom' | 'trail'>;
}

export const TrailRow = (props: TrailRowProps) => {
  const readText = useFirstRoomTexts();
  const { enterRoom, trail } = props.controls;
  const [isListOpen, setListOpen] = createSignal(false);
  const previousId = followSource(trail, (source) => source.previousId);
  const nextId = followSource(trail, (source) => source.nextId);
  const visitedRooms = followSource(trail, (source) => source.visitedRooms);
  const hasOtherRooms = () => visitedRooms().length > 1;
  const listsRooms = () => isListOpen() && hasOtherRooms();
  return (
    <div class={styles['trail']} data-part="trail">
      <LoadedPanel when={listsRooms()}>
        <VisitedRooms rooms={visitedRooms()} onEnter={enterRoom} />
      </LoadedPanel>
      <button
        class={styles['end']}
        data-part="trail-end"
        type="button"
        data-landmark={'previous-room' satisfies Landmark}
        title={readText('room.history.button.back.tooltip')}
        disabled={previousId() === undefined}
        onClick={() => enterRoom(previousId() ?? 0)}
      >
        <ArtIcon name="previous-room" title="◀" />
      </button>
      <button
        class={styles['middle']}
        type="button"
        data-landmark={'visited-rooms' satisfies Landmark}
        title={readText('room.history.button.tooltip')}
        aria-expanded={listsRooms() ? 'true' : 'false'}
        disabled={!hasOtherRooms()}
        onClick={() => setListOpen(!isListOpen())}
      >
        <ArtIcon name="visited-rooms" title="…" />
      </button>
      <button
        class={styles['end']}
        data-part="trail-end"
        type="button"
        data-landmark={'next-room' satisfies Landmark}
        title={readText('room.history.button.forward.tooltip')}
        disabled={nextId() === undefined}
        onClick={() => enterRoom(nextId() ?? 0)}
      >
        <ArtIcon name="next-room" title="▶" />
      </button>
    </div>
  );
};
