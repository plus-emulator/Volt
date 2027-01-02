const waitForNextTask = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

export class LoadingWatch {
  readonly #loading = new Set<Promise<unknown>>();

  readonly watch =
    <Parameters extends readonly unknown[], Loaded extends Promise<unknown> | undefined>(
      load: (...parameters: Parameters) => Loaded,
    ) =>
    (...parameters: Parameters): Loaded => {
      const loaded = load(...parameters);
      if (loaded) void this.#follow(loaded);
      return loaded;
    };

  async finish(): Promise<void> {
    if (this.#loading.size === 0) return;
    await Promise.allSettled(this.#loading);
    await waitForNextTask();
    await this.finish();
  }

  async #follow(loaded: Promise<unknown>): Promise<void> {
    this.#loading.add(loaded);
    await Promise.allSettled([loaded]);
    this.#loading.delete(loaded);
  }
}
