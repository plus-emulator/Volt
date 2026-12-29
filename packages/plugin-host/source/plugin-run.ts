const MOST_ERRORS = 3;

type Handler<Inputs extends readonly unknown[], Result> = (...inputs: Inputs) => Result;

interface RunOptions {
  readonly id: string;
  readonly version: string;
  readonly onError: (kind: string, error: unknown) => void;
  readonly onStop: () => void;
}

export class PluginRun {
  readonly id: string;
  readonly version: string;
  readonly #options: RunOptions;
  readonly #removals = new Set<() => void>();
  #errorCount = 0;
  #isStopped = false;

  constructor(options: RunOptions) {
    this.#options = options;
    this.id = options.id;
    this.version = options.version;
  }

  get isStopped(): boolean {
    return this.#isStopped;
  }

  keep(remove: () => void): () => void {
    const removeOnce = (): void => {
      if (this.#removals.delete(removeOnce)) remove();
    };
    this.#removals.add(removeOnce);
    if (this.#isStopped) removeOnce();
    return removeOnce;
  }

  protect<Inputs extends readonly unknown[]>(handler: Handler<Inputs, unknown>): Handler<Inputs, void> {
    return (...inputs) => {
      try {
        const outcome = handler(...inputs);
        if (outcome instanceof Promise) outcome.catch((error: unknown) => this.fail('handler', error));
      } catch (error) {
        this.fail('handler', error);
      }
    };
  }

  protectChoice<Inputs extends readonly unknown[]>(handler: Handler<Inputs, boolean>): Handler<Inputs, boolean> {
    return (...inputs) => {
      try {
        return handler(...inputs);
      } catch (error) {
        this.fail('handler', error);
        return false;
      }
    };
  }

  protectChange<Value>(handler: Handler<[Value], Value>): Handler<[Value], Value> {
    return (value) => {
      try {
        return handler(value);
      } catch (error) {
        this.fail('handler', error);
        return value;
      }
    };
  }

  fail(kind: string, error: unknown): void {
    this.#errorCount += 1;
    this.#options.onError(kind, error);
    if (this.#errorCount === MOST_ERRORS) this.stop();
  }

  stop(): void {
    if (this.#isStopped) return;
    this.#isStopped = true;
    for (const remove of this.#removals) remove();
    this.#options.onStop();
  }
}
