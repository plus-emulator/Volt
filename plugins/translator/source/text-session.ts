import type { PluginApi } from '@volt/plugin-api';
import type { AskPace } from './ask-pace.ts';
import { type TextsMessage, tellTextsAsk } from './generated/messages.ts';
import { hashText } from './hash-text.ts';
import type { TextCache } from './text-cache.ts';

const MOST_HASHES = 300;
const PAUSE_MILLISECONDS = 500;
const ANSWER_MILLISECONDS = [5000, 30_000, 120_000];
const UNNAMED_FURNITURE = /^[a-z\d*]+(?:_[a-z\d*]+)+ (?:desc|name)$/i;
const MOST_OPEN_TEXTS = 20_000;
const CHOICE_OF_FORMS = '%{';

interface SessionSources {
  readonly hotel: PluginApi;
  readonly cache: TextCache;
  readonly pace: AskPace;
  readonly askedHashes: Set<string>;
  readonly hotelLanguage: string;
  readonly language: string;
}

const isTranslatable = (text: string): boolean => !UNNAMED_FURNITURE.test(text) && !text.includes(CHOICE_OF_FORMS);

export class TextSession {
  readonly #sources: SessionSources;
  readonly #languages: string;
  readonly #openTexts = new Map<string, string>();
  readonly #queues: string[][] = [[], ...ANSWER_MILLISECONDS.map(() => [])];
  readonly #stopWatching: () => void;
  #isPausing = false;
  #isStopped = false;

  constructor(sources: SessionSources) {
    this.#sources = sources;
    this.#languages = `${sources.hotelLanguage}>${sources.language}`;
    this.#stopWatching = sources.hotel.textReplacements.watchMissing((texts) => this.#add(texts));
  }

  isFor(hotelLanguage: string, language: string): boolean {
    return this.#sources.hotelLanguage === hotelLanguage && this.#sources.language === language;
  }

  ask(): void {
    if (this.#isPausing || this.#isStopped) return;
    for (const [round, queue] of this.#queues.entries()) {
      this.#queues[round] = queue.filter((hash) => this.#openTexts.has(hash));
    }
    const round = this.#queues.findIndex((queue) => queue.length > 0);
    const room = round < 0 ? 0 : this.#sources.pace.countRoom(round > 0);
    const hashes = this.#queues[round]?.splice(0, Math.min(MOST_HASHES, room)) ?? [];
    if (hashes.length > 0) this.#send(hashes, round);
  }

  answer({ hotelLanguage, language, texts }: TextsMessage): void {
    if (!this.isFor(hotelLanguage, language)) return;
    const replacements = new Map<string, string>();
    for (const { hash, text } of texts) {
      const source = this.#openTexts.get(hash);
      this.#openTexts.delete(hash);
      if (source === undefined || text === '') continue;
      this.#sources.cache.add(this.#languages, hash, text);
      replacements.set(source, text);
    }
    this.#sources.hotel.textReplacements.replace(replacements);
  }

  stop(): void {
    this.#isStopped = true;
    this.#stopWatching();
    this.#sources.hotel.textReplacements.clear();
  }

  #add(texts: readonly string[]): void {
    const { askedHashes, cache, hotel } = this.#sources;
    const replacements = new Map<string, string>();
    for (const text of texts.filter(isTranslatable)) {
      const hash = hashText(text);
      const known = cache.find(this.#languages, hash);
      if (known !== undefined) replacements.set(text, known);
      else if (!this.#openTexts.has(hash)) {
        this.#openTexts.set(hash, text);
        this.#queues[askedHashes.has(hash) ? 1 : 0]?.push(hash);
      }
    }
    for (const hash of this.#openTexts.keys()) {
      if (this.#openTexts.size <= MOST_OPEN_TEXTS) break;
      this.#openTexts.delete(hash);
    }
    hotel.textReplacements.replace(replacements);
    this.ask();
  }

  #send(hashes: string[], round: number): void {
    const { askedHashes, hotel, pace } = this.#sources;
    pace.take(hashes.length);
    if (askedHashes.size > MOST_OPEN_TEXTS) askedHashes.clear();
    for (const hash of hashes) askedHashes.add(hash);
    hotel.messages.send(tellTextsAsk({ hashes }));
    this.#isPausing = true;
    hotel.wait(PAUSE_MILLISECONDS, () => {
      this.#isPausing = false;
      this.ask();
    });
    const answerMilliseconds = ANSWER_MILLISECONDS[round];
    if (answerMilliseconds === undefined) return;
    hotel.wait(answerMilliseconds, () => {
      this.#queues[round + 1]?.push(...hashes);
      this.ask();
    });
  }
}
