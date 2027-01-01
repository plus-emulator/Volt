import { Subscribable } from './subscribable.ts';

const NO_WORDS: ReadonlySet<string> = new Set();

export class HiddenWords extends Subscribable {
  #words: ReadonlySet<string> = NO_WORDS;

  get words(): ReadonlySet<string> {
    return this.#words;
  }

  replace(words: Iterable<string>): void {
    this.#words = new Set(words);
    this.announce();
  }

  add(word: string): void {
    this.replace([...this.#words, word]);
  }

  remove(word: string): void {
    this.replace([...this.#words].filter((kept) => kept !== word));
  }
}
