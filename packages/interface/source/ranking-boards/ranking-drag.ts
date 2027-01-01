import { followPointer } from '../panel/follow-pointer.ts';
import type { RankingDraft } from '../ranking-draft.ts';
import type { RoomView, ScreenPoint } from '../room-view.ts';
import { findRankingPlace, locateRanking } from './place-ranking.ts';

export const createRankingDrag = (view: RoomView, readDraft: () => RankingDraft | undefined) => {
  let grasp: ScreenPoint | undefined;
  return followPointer(() => {
    const draft = readDraft();
    if (!draft) return undefined;
    return {
      hold: ({ clientX, clientY }) => {
        const spot = locateRanking(view, draft.ranking.place);
        grasp = { x: spot.x - clientX, y: spot.y - clientY };
      },
      drag: ({ clientX, clientY }) => {
        if (grasp) draft.onMove(findRankingPlace(view, { x: grasp.x + clientX, y: grasp.y + clientY }));
      },
      drop: () => {
        grasp = undefined;
      },
    };
  });
};
