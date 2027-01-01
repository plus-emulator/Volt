import type {
  HolderReference,
  LabelStyle,
  ShownRanking,
  SpeechCard,
  SpeechEnding,
  WiredLink,
  WiredRoom,
  WiredScreen,
} from '@volt/world';
import type { Accessor } from 'solid-js';
import type { RankingDraft } from './ranking-draft.ts';

export interface LabelControls {
  readonly write: (furnitureId: number, text: string) => void;
  readonly style: (furnitureId: number, style: LabelStyle) => void;
  readonly styledId: Accessor<number | undefined>;
  readonly openStyle: (furnitureId: number) => void;
  readonly closeStyle: () => void;
}

interface CinematicControls {
  readonly skip: () => void;
  readonly finishSpeechCard: (roomId: number, card: SpeechCard, ending: SpeechEnding) => void;
}

export interface LinkControls {
  readonly close: () => void;
  readonly request: (furnitureId: number) => void;
  readonly choose: (choice: Pick<WiredLink, 'furnitureId' | 'isHearingOwnRoom' | 'networkId'>) => void;
  readonly createNetwork: (furnitureId: number, name: string) => void;
  readonly renameNetwork: (furnitureId: number, networkId: string, name: string) => void;
  readonly deleteNetwork: (furnitureId: number, networkId: string) => void;
  readonly requestConnections: (furnitureId: number, networkId: string) => void;
}

interface RankingControls {
  readonly chooseVariable: (rankingId: number, variableId: string) => void;
  readonly follow: (ranking: ShownRanking, parts: readonly number[]) => void;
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

export interface WiredRoomControls {
  readonly loadTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly snapshot: WiredRoom;
  readonly cinematic: CinematicControls;
  readonly labels: LabelControls;
  readonly links: LinkControls;
  readonly rankings: RankingControls;
  readonly screens: ScreenControls;
  readonly chooseMenuEntry: (holder: HolderReference, entryId: number) => void;
  readonly closeMenu: () => void;
  readonly pictureArtUrl: string;
}
