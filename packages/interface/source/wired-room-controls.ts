import type {
  HolderReference,
  Labels,
  LabelStyle,
  ShownRanking,
  SpeechCard,
  SpeechEnding,
  WiredLink,
  WiredRoom,
  WiredScreen,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { RankingDraft } from './ranking-draft.ts';

interface LabelCommands {
  readonly write: (furnitureId: number, text: string) => void;
  readonly style: (furnitureId: number, style: LabelStyle) => void;
}

interface LabelWindow {
  readonly styledId: Accessor<number | undefined>;
  readonly open: (furnitureId: number) => void;
  readonly close: () => void;
}

interface CinematicControls {
  readonly skip: () => void;
  readonly finishSpeechCard: (roomId: number, card: SpeechCard, ending: SpeechEnding) => void;
}

export interface WiredLinkControls {
  readonly close: () => void;
  readonly request: (furnitureId: number) => void;
  readonly choose: (choice: Pick<WiredLink, 'furnitureId' | 'isHearingOwnRoom' | 'networkId'>) => void;
  readonly createNetwork: (furnitureId: number, name: string) => void;
  readonly renameNetwork: (furnitureId: number, networkId: string, name: string) => void;
  readonly deleteNetwork: (furnitureId: number, networkId: string) => void;
  readonly requestConnections: (furnitureId: number, networkId: string) => void;
}

interface RankingCommands {
  readonly chooseVariable: (rankingId: number, variableId: string) => void;
  readonly follow: (ranking: ShownRanking, parts: readonly number[]) => void;
}

interface RankingEdit {
  readonly draft: Accessor<RankingDraft | undefined>;
  readonly showDraft: (draft: RankingDraft | undefined) => void;
}

export interface ScreenControls {
  readonly answer: (furnitureId: number, input: string) => void;
  readonly close: (furnitureId: number) => void;
  readonly requestSetup: (furnitureId: number) => void;
  readonly forgetProblem: () => void;
  readonly closeSetup: () => void;
  readonly save: (screen: WiredScreen) => void;
}

interface ClickCommands {
  readonly pauseRules: (isPaused: boolean) => void;
  readonly endPause: () => void;
  readonly chooseMenuEntry: (holder: HolderReference, entryId: number) => void;
  readonly closeMenu: () => void;
}

export interface WiredRoomControls {
  readonly snapshot: WiredRoom;
  readonly cinematic: CinematicControls;
  readonly labels: LabelCommands;
  readonly labelWindow: LabelWindow;
  readonly clicks: ClickCommands;
  readonly links: WiredLinkControls;
  readonly rankings: RankingCommands;
  readonly rankingEdit: RankingEdit;
  readonly screens: ScreenControls;
}

export const createLabelWindow = (labels: Labels): LabelWindow => {
  const [styledId, setStyledId] = createSignal<number>();
  const close = (): void => {
    setStyledId(undefined);
  };
  labels.subscribe(() => {
    if (!labels.byFurnitureId.has(styledId() ?? 0)) close();
  });
  return { styledId, open: (furnitureId) => setStyledId(furnitureId), close };
};

export const createRankingEdit = (): RankingEdit => {
  const [draft, setDraft] = createSignal<RankingDraft>();
  return { draft, showDraft: (shown) => setDraft(shown) };
};
