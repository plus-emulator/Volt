export interface PlayerDetails {
  readonly id: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly motto: string;
  readonly respectsLeft: number;
  readonly scratchesLeft: number;
}

export class Player {
  #details: PlayerDetails | undefined;
  #isClubMember = false;
  #ignoredIds: ReadonlySet<number> = new Set();
  #permissions: ReadonlySet<string> = new Set();
  readonly #listeners = new Set<() => void>();

  get details(): PlayerDetails | undefined {
    return this.#details;
  }

  get isClubMember(): boolean {
    return this.#isClubMember;
  }

  get ignoredIds(): ReadonlySet<number> {
    return this.#ignoredIds;
  }

  get permissions(): ReadonlySet<string> {
    return this.#permissions;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  describe(details: PlayerDetails): void {
    this.#details = details;
    this.#announce();
  }

  changeClubLevel(clubLevel: number): void {
    this.#isClubMember = clubLevel > 0;
    this.#announce();
  }

  changeFigure(figure: string, gender: string): void {
    if (this.#details) this.describe({ ...this.#details, figure, gender });
  }

  spendRespect(): void {
    if (this.#details) this.describe({ ...this.#details, respectsLeft: this.#details.respectsLeft - 1 });
  }

  spendScratch(): void {
    if (this.#details) this.describe({ ...this.#details, scratchesLeft: this.#details.scratchesLeft - 1 });
  }

  permit(permissions: Iterable<string>): void {
    this.#permissions = new Set(permissions);
    this.#announce();
  }

  replaceIgnored(ignoredIds: Iterable<number>): void {
    this.#ignoredIds = new Set(ignoredIds);
    this.#announce();
  }

  ignore(accountId: number): void {
    this.replaceIgnored([...this.#ignoredIds, accountId]);
  }

  stopIgnoring(accountId: number): void {
    this.replaceIgnored(this.#ignoredIds.difference(new Set([accountId])));
  }

  #announce(): void {
    for (const listener of this.#listeners) listener();
  }
}
