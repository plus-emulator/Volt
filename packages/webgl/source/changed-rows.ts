export interface RowRun {
  readonly start: number;
  end: number;
}

export class ChangedRows {
  readonly #runs: RowRun[] = [];

  get runs(): readonly RowRun[] {
    return this.#runs;
  }

  clear(): void {
    this.#runs.length = 0;
  }

  mark(row: number): void {
    const run = this.#runs.at(-1);
    if (run && row <= run.end) run.end = row + 1;
    else this.#runs.push({ start: row, end: row + 1 });
  }
}
