import type { FloorFurniture } from './furniture.ts';
import { hasLostFurniture } from './furniture-loss.ts';
import type { Room } from './room.ts';
import { Subscribable } from './subscribable.ts';

type ResolutionStage = 'open' | 'achieved' | 'failed';

export interface EngravedResolution {
  readonly stage: ResolutionStage;
  readonly badgeCode: string;
  readonly playerName: string;
  readonly date: string;
}

export interface ResolutionChoice {
  readonly achievementId: number;
  readonly level: number;
  readonly badgeCode: string;
  readonly targetLevel: number;
  readonly refusal: number | undefined;
}

export interface ResolutionOffer {
  readonly kind: 'offer';
  readonly furnitureId: number;
  readonly choices: readonly ResolutionChoice[];
  readonly endsAt: number;
}

export interface ResolutionProgress {
  readonly kind: 'progress';
  readonly furnitureId: number;
  readonly achievementId: number;
  readonly badgeCode: string;
  readonly progress: number;
  readonly goal: number;
  readonly endsAt: number;
}

const STAGES: ReadonlyMap<string, ResolutionStage> = new Map([
  ['2', 'achieved'],
  ['3', 'failed'],
]);
const NO_BADGE = 'ACH_0';

export const readResolution = ({ texts }: Pick<FloorFurniture, 'texts'>): EngravedResolution => {
  const [state = '', badgeCode = '', playerName = '', date = ''] = texts;
  return {
    stage: STAGES.get(state) ?? 'open',
    badgeCode: badgeCode === NO_BADGE ? '' : badgeCode,
    playerName,
    date,
  };
};

export class Resolutions extends Subscribable {
  #opened: ResolutionOffer | ResolutionProgress | undefined;
  #completedBadgeCode: string | undefined;

  constructor(room: Room) {
    super();
    room.subscribe((change) => {
      if (hasLostFurniture(room, change, this.#opened?.furnitureId)) this.open(undefined);
    });
  }

  get opened(): ResolutionOffer | ResolutionProgress | undefined {
    return this.#opened;
  }

  get completedBadgeCode(): string | undefined {
    return this.#completedBadgeCode;
  }

  open(opened: ResolutionOffer | ResolutionProgress | undefined): void {
    this.#opened = opened;
    this.announce();
  }

  complete(badgeCode: string | undefined): void {
    this.#completedBadgeCode = badgeCode;
    this.announce();
  }
}
