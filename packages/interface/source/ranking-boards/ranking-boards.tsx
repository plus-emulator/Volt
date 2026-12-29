import { listRankingParts, type ShownRanking } from '@volt/world';
import { createEffect, createMemo, For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';
import { RankingBoard } from './ranking-board.tsx';
import styles from './ranking-boards.module.css';

interface PlacedRankingProps {
  readonly ranking: ShownRanking;
  readonly controls: RoomControls;
}

const hasSameRows = (one: ShownRanking, other: ShownRanking): boolean =>
  one.revision === other.revision &&
  one.variableId === other.variableId &&
  String(listRankingParts(one)) === String(listRankingParts(other));

const PlacedRanking = (props: PlacedRankingProps) => {
  const { rankings, state } = props.controls.wiredRoom;
  const place = (): string => {
    const camera = props.controls.view.cameraShift();
    const spot = props.controls.view.locatePosition(props.ranking.position);
    return `calc(${camera.x + spot.x}px - 50%) calc(${camera.y + spot.y}px - 100%)`;
  };
  const followed = createMemo(() => props.ranking, { equals: hasSameRows });
  createEffect(followed, (ranking) => rankings.follow(ranking, listRankingParts(ranking)));
  return (
    <div class={styles['place']} style={{ translate: place() }}>
      <RankingBoard
        ranking={props.ranking}
        loadPortrait={props.controls.view.loadPortrait}
        onChoose={(variableId) => state.rankings.chooseVariable(props.ranking.id, variableId)}
        onTurn={(pageNumber) => state.rankings.turnPage(props.ranking.id, pageNumber)}
        onOpenProfile={props.controls.profile.open}
      />
    </div>
  );
};

export const RankingBoards = (props: RoomControls) => {
  const shown = followSource(props.wiredRoom.state.rankings, (rankings) => rankings.shown);
  return (
    <For each={shown()} keyed={({ id }) => id}>
      {(ranking) => <PlacedRanking ranking={ranking()} controls={props} />}
    </For>
  );
};
