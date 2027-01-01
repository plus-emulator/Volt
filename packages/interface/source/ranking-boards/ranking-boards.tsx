import { listRankingParts, type ShownRanking } from '@volt/world';
import { createEffect, createMemo, createSignal, For, untrack } from 'solid-js';
import { followMedia } from '../follow-media.ts';
import { followSource } from '../follow-source.ts';
import type { RankingDraft } from '../ranking-draft.ts';
import type { RoomControls } from '../room-controls.ts';
import { WiredTextProvider } from '../wired-texts.tsx';
import { applyRankingDraft, NEW_RANKING } from './apply-ranking-draft.ts';
import { pinRanking } from './place-ranking.ts';
import { RankingBoard } from './ranking-board.tsx';
import styles from './ranking-boards.module.css';
import { createRankingDrag } from './ranking-drag.ts';
import '../window-foundation.css';

interface PlacedRankingProps {
  readonly ranking: ShownRanking;
  readonly controls: RoomControls;
}

const isSmallScreen = followMedia('(width < 60rem) or (height < 30rem)');

let highestLayer = 0;

const hasSameRows = (one: ShownRanking, other: ShownRanking): boolean =>
  one.revision === other.revision &&
  one.variableId === other.variableId &&
  String(listRankingParts(one)) === String(listRankingParts(other));

const findState = (draft: RankingDraft | undefined, ownDraft: RankingDraft | undefined): string | undefined => {
  if (ownDraft) return 'movable';
  return draft ? 'faded' : undefined;
};

const PlacedRanking = (props: PlacedRankingProps) => {
  const { rankings, snapshot } = props.controls.wiredRoom;
  const { view } = props.controls;
  const ownDraft = () => (rankings.draft()?.ranking.id === props.ranking.id ? rankings.draft() : undefined);
  const grip = createRankingDrag(view, ownDraft);
  const [isUnfolded, setIsUnfolded] = createSignal(false);
  const [layer, setLayer] = createSignal(0);
  const fold = (): void => {
    highestLayer += 1;
    setLayer(isUnfolded() ? 0 : highestLayer);
    setIsUnfolded(!isUnfolded());
  };
  const turnPage = (pageNumber: number): void => snapshot.rankings.turnPage(props.ranking.id, pageNumber);
  const followed = createMemo(() => props.ranking, { equals: hasSameRows });
  createEffect(followed, (ranking) => {
    if (ranking.id !== NEW_RANKING) rankings.follow(ranking, listRankingParts(ranking));
  });
  const pageSize = createMemo(() => props.ranking.pageSize);
  createEffect(pageSize, () => {
    if (untrack(() => props.ranking.pageNumber) > 0) turnPage(0);
  });
  return (
    <div
      class={styles['place']}
      data-state={findState(rankings.draft(), ownDraft())}
      style={{
        translate: pinRanking(view, props.ranking.place, isSmallScreen()),
        scale: isSmallScreen() ? undefined : view.roomScale(),
        'z-index': layer(),
      }}
      onPointerDown={grip.onPointerDown}
      onPointerMove={grip.onPointerMove}
      onLostPointerCapture={grip.onLostPointerCapture}
    >
      <RankingBoard
        ranking={props.ranking}
        isOpen={isUnfolded() || !isSmallScreen()}
        onFold={isSmallScreen() ? fold : undefined}
        onChoose={(variableId) => snapshot.rankings.chooseVariable(props.ranking.id, variableId)}
        onTurn={turnPage}
        onOpenProfile={props.controls.profile.open}
      />
    </div>
  );
};

export const RankingBoards = (props: RoomControls) => {
  const shown = followSource(props.wiredRoom.snapshot.rankings, (rankings) => rankings.shown);
  const rankings = createMemo(() => applyRankingDraft(shown(), props.wiredRoom.rankings.draft()));
  return (
    <WiredTextProvider load={props.wiredRoom.loadTexts}>
      <div class={styles['boards']}>
        <For each={rankings()} keyed={({ id }) => id}>
          {(ranking) => <PlacedRanking ranking={ranking()} controls={props} />}
        </For>
      </div>
    </WiredTextProvider>
  );
};
