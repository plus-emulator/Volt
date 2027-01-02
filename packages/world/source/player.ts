import { Subscribable } from './subscribable.ts';

export interface PlayerDetails {
  readonly id: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly motto: string;
  readonly respectsLeft: number;
  readonly scratchesLeft: number;
  readonly canChangeName: boolean;
  readonly respectRefillsLeft: number;
  readonly dailyRespects: number;
}

export type NameVerdict = 'free' | 'short' | 'long' | 'invalid' | 'taken';

export interface NameCheck {
  readonly name: string;
  readonly verdict: NameVerdict;
  readonly suggestions: readonly string[];
}

export class Player extends Subscribable {
  #details: PlayerDetails | undefined;
  #isClubMember = false;
  #canUseCamera = false;
  #canBuildLargeFloors = false;
  #ignoredIds: ReadonlySet<number> = new Set();
  #nameCheck: NameCheck | undefined;
  #permissions: ReadonlySet<string> = new Set();

  get details(): PlayerDetails | undefined {
    return this.#details;
  }

  get isClubMember(): boolean {
    return this.#isClubMember;
  }

  get canUseCamera(): boolean {
    return this.#canUseCamera;
  }

  get canBuildLargeFloors(): boolean {
    return this.#canBuildLargeFloors;
  }

  get ignoredIds(): ReadonlySet<number> {
    return this.#ignoredIds;
  }

  get nameCheck(): NameCheck | undefined {
    return this.#nameCheck;
  }

  get permissions(): ReadonlySet<string> {
    return this.#permissions;
  }

  describe(details: PlayerDetails): void {
    this.#details = details;
    this.announce();
  }

  changeClubLevel(clubLevel: number): void {
    this.#isClubMember = clubLevel > 0;
    this.announce();
  }

  changeFigure(figure: string, gender: string): void {
    if (this.#details) this.describe({ ...this.#details, figure, gender });
  }

  checkName(nameCheck: NameCheck): void {
    this.#nameCheck = nameCheck;
    this.announce();
  }

  changeName(name: string): void {
    this.#nameCheck = undefined;
    if (this.#details) this.describe({ ...this.#details, name, canChangeName: false });
  }

  refillRespects(): void {
    if (!this.#details) return;
    const { dailyRespects, respectRefillsLeft } = this.#details;
    this.describe({ ...this.#details, respectsLeft: dailyRespects, respectRefillsLeft: respectRefillsLeft - 1 });
  }

  regainRespect(): void {
    if (this.#details) this.describe({ ...this.#details, respectsLeft: this.#details.respectsLeft + 1 });
  }

  spendRespect(): void {
    if (this.#details) this.describe({ ...this.#details, respectsLeft: this.#details.respectsLeft - 1 });
  }

  spendScratch(): void {
    if (this.#details) this.describe({ ...this.#details, scratchesLeft: this.#details.scratchesLeft - 1 });
  }

  regainScratch(): void {
    if (this.#details) this.describe({ ...this.#details, scratchesLeft: this.#details.scratchesLeft + 1 });
  }

  permit(permissions: Iterable<string>): void {
    this.#permissions = new Set(permissions);
    this.announce();
  }

  grantPerks({ canBuildLargeFloors, canUseCamera }: Pick<Player, 'canBuildLargeFloors' | 'canUseCamera'>): void {
    this.#canUseCamera = canUseCamera;
    this.#canBuildLargeFloors = canBuildLargeFloors;
    this.announce();
  }

  replaceIgnored(ignoredIds: Iterable<number>): void {
    this.#ignoredIds = new Set(ignoredIds);
    this.announce();
  }

  ignore(accountId: number): void {
    this.replaceIgnored([...this.#ignoredIds, accountId]);
  }

  stopIgnoring(accountId: number): void {
    this.replaceIgnored(this.#ignoredIds.difference(new Set([accountId])));
  }
}
