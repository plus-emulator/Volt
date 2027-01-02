import type { ShownRanking } from '@volt/world';
import { createEffect, createMemo, createSignal, For } from 'solid-js';
import { followMedia } from '../follow-media.ts';
import { followSource } from '../follow-source.ts';
import { claimHighestLayer } from '../panel/layers.ts';
import type { RankingDraft } from '../ranking-draft.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { WiredTextProvider } from '../wired-texts.tsx';
import { applyRankingDraft, NEW_RANKING } from './apply-ranking-draft.ts';
import { pinRanking } from './place-ranking.ts';
import { RankingBoard } from './ranking-board.tsx';
import styles from './ranking-boards.module.css';
import { createRankingDrag } from './ranking-drag.ts';
import { listRankingParts, openRankingPage, type PagedRanking } from './ranking-pages.ts';
import '../window-foundation.css';

interface PlacedRankingProps {
  readonly ranking: ShownRanking;
  readonly controls: Pick<HotelControls, 'profile' | 'view' | 'wiredRoom'>;
}

const isSmallScreen = followMedia('(width < 60rem) or (height < 30rem)');

const findEdition = ({ pageSize, revision, variableId }: ShownRanking): string =>
  [revision, variableId, pageSize].join(' ');

const hasSameRows = (one: PagedRanking, other: PagedRanking): boolean =>
  one.revision === other.revision &&
  one.variableId === other.variableId &&
  String(listRankingParts(one)) === String(listRankingParts(other));

const findState = (draft: RankingDraft | undefined, ownDraft: RankingDraft | undefined): string | undefined => {
  if (ownDraft) return 'movable';
  return draft ? 'faded' : undefined;
};

const PlacedRanking = (props: PlacedRankingProps) => {
  const { rankingEdit, rankings } = props.controls.wiredRoom;
  const { view } = props.controls;
  const ownDraft = () => (rankingEdit.draft()?.ranking.id === props.ranking.id ? rankingEdit.draft() : undefined);
  const grip = createRankingDrag(view, ownDraft);
  const [isUnfolded, setIsUnfolded] = createSignal(false);
  const [layer, setLayer] = createSignal(0);
  const fold = (): void => {
    setLayer(isUnfolded() ? 0 : claimHighestLayer());
    setIsUnfolded(!isUnfolded());
  };
  const edition = createMemo(() => findEdition(props.ranking));
  const [pageNumber, turnPage] = createSignal(() => {
    edition();
    return 0;
  });
  const ranking = createMemo(() => openRankingPage(props.ranking, pageNumber()));
  const followed = createMemo(ranking, { equals: hasSameRows });
  createEffect(followed, (shown) => {
    if (shown.id !== NEW_RANKING) rankings.follow(shown, listRankingParts(shown));
  });
  return (
    <div
      class={styles['place']}
      data-state={findState(rankingEdit.draft(), ownDraft())}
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
        ranking={ranking()}
        isOpen={isUnfolded() || !isSmallScreen()}
        onFold={isSmallScreen() ? fold : undefined}
        onChoose={(variableId) => rankings.chooseVariable(props.ranking.id, variableId)}
        onTurn={turnPage}
        onOpenProfile={props.controls.profile.commands.open}
      />
    </div>
  );
};

export const RankingBoards = (props: {
  readonly controls: Pick<HotelControls, 'profile' | 'view' | 'wired' | 'wiredRoom'>;
}) => {
  const shown = followSource(props.controls.wiredRoom.snapshot.rankings, (rankings) => rankings.shown);
  const rankings = createMemo(() => applyRankingDraft(shown(), props.controls.wiredRoom.rankingEdit.draft()));
  return (
    <WiredTextProvider load={props.controls.wired.loadTexts}>
      <div class={styles['boards']}>
        <For each={rankings()} keyed={({ id }) => id}>
          {(ranking) => <PlacedRanking ranking={ranking()} controls={props.controls} />}
        </For>
      </div>
    </WiredTextProvider>
  );
};
