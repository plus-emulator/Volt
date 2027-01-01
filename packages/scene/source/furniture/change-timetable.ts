export class ChangeTimetable {
  readonly #changingIds = new Set<number>();
  #nextChangeAt = Number.POSITIVE_INFINITY;

  get nextChangeAt(): number {
    return this.#nextChangeAt;
  }

  get changingIds(): ReadonlySet<number> {
    return this.#changingIds;
  }

  add(id: number): void {
    this.#changingIds.add(id);
  }

  plan(findChange: (id: number) => number | undefined): void {
    this.#nextChangeAt = Number.POSITIVE_INFINITY;
    for (const id of this.#changingIds) {
      const changeAt = findChange(id) ?? Number.POSITIVE_INFINITY;
      this.#nextChangeAt = Math.min(this.#nextChangeAt, changeAt);
      if (changeAt === Number.POSITIVE_INFINITY) this.#changingIds.delete(id);
    }
  }
}
