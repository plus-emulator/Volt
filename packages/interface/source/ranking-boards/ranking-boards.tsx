import { listRankingParts, type ShownRanking } from '@volt/world';
import { createEffect, createMemo, createSignal, For } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { pinAbove } from '../pin-above.ts';
import type { RoomControls } from '../room-controls.ts';
import { WiredTextProvider } from '../wired-texts.tsx';
import { RankingBoard } from './ranking-board.tsx';
import styles from './ranking-boards.module.css';

interface PlacedRankingProps {
  readonly ranking: ShownRanking;
  readonly controls: RoomControls;
}

const SMALL_SCREEN = matchMedia('(width < 60rem) or (height < 30rem)');

let highestLayer = 0;

const hasSameRows = (one: ShownRanking, other: ShownRanking): boolean =>
  one.revision === other.revision &&
  one.variableId === other.variableId &&
  String(listRankingParts(one)) === String(listRankingParts(other));

const PlacedRanking = (props: PlacedRankingProps) => {
  const { rankings, snapshot } = props.controls.wiredRoom;
  const [isOpen, setIsOpen] = createSignal(!SMALL_SCREEN.matches);
  const [layer, setLayer] = createSignal(0);
  const fold = (): void => {
    highestLayer += 1;
    setLayer(isOpen() ? 0 : highestLayer);
    setIsOpen(!isOpen());
  };
  const place = (): string => {
    const { roomShift, locatePosition } = props.controls.view;
    return pinAbove(roomShift(), locatePosition(props.ranking.position));
  };
  const followed = createMemo(() => props.ranking, { equals: hasSameRows });
  createEffect(followed, (ranking) => rankings.follow(ranking, listRankingParts(ranking)));
  return (
    <div class={styles['place']} style={{ translate: place(), 'z-index': layer() }}>
      <RankingBoard
        ranking={props.ranking}
        isOpen={isOpen()}
        onFold={SMALL_SCREEN.matches ? fold : undefined}
        onChoose={(variableId) => snapshot.rankings.chooseVariable(props.ranking.id, variableId)}
        onTurn={(pageNumber) => snapshot.rankings.turnPage(props.ranking.id, pageNumber)}
        onOpenProfile={props.controls.profile.open}
      />
    </div>
  );
};

export const RankingBoards = (props: RoomControls) => {
  const shown = followSource(props.wiredRoom.snapshot.rankings, (rankings) => rankings.shown);
  return (
    <WiredTextProvider load={props.wiredRoom.loadTexts}>
      <div class={styles['boards']}>
        <For each={shown()} keyed={({ id }) => id}>
          {(ranking) => <PlacedRanking ranking={ranking()} controls={props} />}
        </For>
      </div>
    </WiredTextProvider>
  );
};
