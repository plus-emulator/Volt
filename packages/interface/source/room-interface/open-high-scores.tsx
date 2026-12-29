import type { FloorFurniture, HighScores } from '@volt/world';
import { createSignal, lazy, onCleanup, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { RoomControls } from '../room-controls.ts';

const HighScoreBoard = lazy(() => import('../high-score-board/high-score-board.tsx'), { export: 'HighScoreBoard' });

interface ScoreBoard extends FloorFurniture {
  readonly highScores: HighScores;
}

const OPEN_STATE = '1';

const isOpenBoard = (furniture: FloorFurniture): furniture is ScoreBoard =>
  furniture.highScores !== undefined && furniture.state === OPEN_STATE;

export const OpenHighScores = (props: Pick<RoomControls, 'room' | 'view'>) => {
  const { floorFurniture } = props.room;
  const [board, setBoard] = createSignal<ScoreBoard | undefined>([...floorFurniture.values()].findLast(isOpenBoard));
  const follow = (id: number): void => {
    const furniture = floorFurniture.get(id);
    if (furniture && isOpenBoard(furniture)) setBoard(furniture);
    else setBoard((shown) => (shown?.id === id ? undefined : shown));
  };
  onCleanup(
    props.room.subscribe((change) => {
      if (change.kind === 'furniture' && change.furniture.kind === 'floor') follow(change.furniture.id);
    }),
  );
  return (
    <LoadedPanel>
      <Show when={board()}>
        {(shown) => <HighScoreBoard position={shown().position} highScores={shown().highScores} view={props.view} />}
      </Show>
    </LoadedPanel>
  );
};
