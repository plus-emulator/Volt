export interface TrophyContent {
  readonly kind: 'trophy';
  readonly furnitureId: number;
  readonly typeId: number;
  readonly winnerName: string;
  readonly date: string;
  readonly text: string;
}

export interface CreditsContent {
  readonly kind: 'credits';
  readonly furnitureId: number;
  readonly credits: number;
}

export interface GiftContent {
  readonly kind: 'gift';
  readonly furnitureId: number;
  readonly message: string;
  readonly senderName: string;
  readonly senderFigure: string;
  readonly isFromStaff: boolean;
  readonly canOpen: boolean;
}

export type LiveTopic =
  | 'areaHider'
  | 'backdrop'
  | 'badgeDisplay'
  | 'engraving'
  | 'figureGate'
  | 'mannequin'
  | 'musicPlayer'
  | 'mysteryTrophy'
  | 'oneTimeUse'
  | 'photo'
  | 'recolorable'
  | 'recyclerBox'
  | 'resolution'
  | 'seed'
  | 'skullEngraving'
  | 'stackHeight'
  | 'teleporterPair'
  | 'treatment'
  | 'walkHeight'
  | 'wantedEngraving';

export interface LiveContent {
  readonly kind: 'live';
  readonly topic: LiveTopic;
  readonly furnitureId: number;
}

export type OpenedFurniture = TrophyContent | CreditsContent | GiftContent | LiveContent;
