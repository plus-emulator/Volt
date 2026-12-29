interface FurnitureOwner {
  readonly ownerId: number;
  readonly ownerName: string;
}

export class FurnitureOwners {
  readonly #namesById = new Map<number, string>();

  findName(ownerId: number): string {
    return this.#namesById.get(ownerId) ?? '';
  }

  remember(owners: readonly FurnitureOwner[]): void {
    for (const { ownerId, ownerName } of owners) this.#namesById.set(ownerId, ownerName);
  }

  forget(): void {
    this.#namesById.clear();
  }
}
