import { createSignal, lazy } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import styles from './room-tools.module.css';

const VisitedRooms = lazy(() => import('./visited-rooms.tsx'), { export: 'VisitedRooms' });

interface TrailRowProps {
  readonly navigation: Pick<NavigatorControls, 'enterRoom' | 'trail'>;
  readonly roomId: number;
}

const MOST_SHOWN = 8;

export const TrailRow = (props: TrailRowProps) => {
  const readText = useFirstRoomTexts();
  const { enterRoom, trail } = props.navigation;
  const [isListOpen, setListOpen] = createSignal(false);
  const previousId = followSource(trail, (source) => source.previousId);
  const nextId = followSource(trail, (source) => source.nextId);
  const visitedRooms = followSource(trail, (source) => source.visitedRooms);
  const otherRooms = () =>
    visitedRooms()
      .filter(({ id }) => id !== props.roomId)
      .slice(0, MOST_SHOWN);
  const listsRooms = () => isListOpen() && otherRooms().length > 0;
  return (
    <div class={styles['trail']}>
      <LoadedPanel when={listsRooms()}>
        <VisitedRooms rooms={otherRooms()} onEnter={enterRoom} />
      </LoadedPanel>
      <button
        class={styles['end']}
        type="button"
        title={readText('room.history.button.back.tooltip')}
        disabled={previousId() === undefined}
        onClick={() => enterRoom(previousId() ?? 0)}
      >
        <ArtIcon name="previous-room" title="◀" />
      </button>
      <button
        class={styles['middle']}
        type="button"
        title={readText('room.history.button.tooltip')}
        aria-expanded={listsRooms() ? 'true' : 'false'}
        disabled={otherRooms().length === 0}
        onClick={() => setListOpen(!isListOpen())}
      >
        <ArtIcon name="visited-rooms" title="…" />
      </button>
      <button
        class={styles['end']}
        type="button"
        title={readText('room.history.button.forward.tooltip')}
        disabled={nextId() === undefined}
        onClick={() => enterRoom(nextId() ?? 0)}
      >
        <ArtIcon name="next-room" title="▶" />
      </button>
    </div>
  );
};
