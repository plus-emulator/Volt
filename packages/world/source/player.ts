export interface PlayerDetails {
  readonly id: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly motto: string;
}

export class Player {
  #details: PlayerDetails | undefined;

  get details(): PlayerDetails | undefined {
    return this.#details;
  }

  describe(details: PlayerDetails): void {
    this.#details = details;
  }
}
