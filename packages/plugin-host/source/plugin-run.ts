import type { Guard } from '@volt/plugin-api';
import { NotReadyError } from 'solid-js';
import { BusyMeter } from './busy-meter.ts';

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
  readonly #stopping = new AbortController();
  readonly #busyMeter = new BusyMeter((milliseconds) =>
    this.fail('slow', new Error(`Its handlers held the hotel up for ${Math.round(milliseconds)} ms`)),
  );
  #errorCount = 0;
  #hasEnded = false;

  constructor(options: RunOptions) {
    this.#options = options;
    this.id = options.id;
    this.version = options.version;
  }

  get stopSignal(): AbortSignal {
    return this.#stopping.signal;
  }

  get isStopped(): boolean {
    return this.stopSignal.aborted || this.#hasFailedTooOften;
  }

  get #hasFailedTooOften(): boolean {
    return this.#errorCount >= MOST_ERRORS;
  }

  keep(remove: () => void): () => void {
    const removeOnce = (): void => {
      if (this.#removals.delete(removeOnce)) remove();
    };
    this.#removals.add(removeOnce);
    if (this.isStopped) removeOnce();
    return removeOnce;
  }

  allowUntilEnd<Inputs extends readonly unknown[]>(act: Handler<Inputs, void>): Handler<Inputs, void> {
    return (...inputs) => {
      if (!this.#hasEnded) act(...inputs);
    };
  }

  protect<Inputs extends readonly unknown[]>(handler: Handler<Inputs, unknown>): Handler<Inputs, void> {
    return (...inputs) =>
      this.#attempt(() => {
        const outcome = handler(...inputs);
        if (outcome instanceof Promise) outcome.catch((error: unknown) => this.fail('handler', error));
      }, undefined);
  }

  protectChoice<Inputs extends readonly unknown[]>(handler: Handler<Inputs, unknown>): Handler<Inputs, boolean> {
    return this.protectReading((...inputs) => handler(...inputs) === true, false);
  }

  protectReading<Inputs extends readonly unknown[], Value>(
    handler: Handler<Inputs, Value>,
    fallback: Value,
  ): Handler<Inputs, Value> {
    const read = (...inputs: Inputs): Value => {
      try {
        return handler(...inputs);
      } catch (error) {
        if (error instanceof NotReadyError) return fallback;
        throw error;
      }
    };
    return (...inputs) => this.#attempt(() => read(...inputs), fallback);
  }

  protectChange<Value>(handler: Handler<[Value], unknown>, isValue: Guard<Value>): Handler<[Value], Value> {
    return (value) =>
      this.#attempt(() => {
        const changedValue = handler(value);
        if (!isValue(changedValue)) throw new TypeError('A changed value has another type');
        return changedValue;
      }, value);
  }

  fail(kind: string, error: unknown): void {
    if (this.#hasFailedTooOften) return;
    this.#errorCount += 1;
    this.#options.onError(kind, error);
    if (this.#errorCount === MOST_ERRORS) queueMicrotask(() => this.stop());
  }

  crash(kind: string, error: unknown): void {
    this.fail(kind, error);
    queueMicrotask(() => this.stop());
  }

  stop(): void {
    if (this.stopSignal.aborted) return;
    this.#stopping.abort();
    for (const remove of this.#removals) remove();
    try {
      this.#options.onStop();
    } catch (error) {
      this.#options.onError('stop', error);
    }
    this.#hasEnded = true;
  }

  #attempt<Outcome>(work: () => Outcome, fallback: Outcome): Outcome {
    if (this.isStopped) return fallback;
    try {
      return this.#busyMeter.measure(work);
    } catch (error) {
      this.fail('handler', error);
      return fallback;
    }
  }
}
