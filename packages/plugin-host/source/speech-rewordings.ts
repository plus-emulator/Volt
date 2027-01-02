import type { ChatRewordings } from '@volt/interface';
import { LONGEST_HISTORY } from '@volt/world';

const LONGEST_REWORDING = 1000;
const GAP = /[\s\p{Cc}\p{Zl}\p{Zp}]+/gu;
const UNSEEN = /[^\P{C}\u200C\u200D]/gu;
const VISIBLE = /[\p{L}\p{N}\p{P}\p{S}]/u;

interface Rewording {
  readonly pluginId: string;
  readonly text: string;
}

export class SpeechRewordings {
  readonly #chatRewordings: ChatRewordings;
  readonly #rewordings = new Map<number, Rewording>();

  constructor(chatRewordings: ChatRewordings) {
    this.#chatRewordings = chatRewordings;
  }

  reword(pluginId: string, speechId: number, written: string): void {
    const text = written.replaceAll(GAP, ' ').replaceAll(UNSEEN, '').trim();
    if (text.length > LONGEST_REWORDING) return;
    this.#rewordings.delete(speechId);
    if (VISIBLE.test(text)) this.#rewordings.set(speechId, { pluginId, text });
    for (const oldestId of this.#rewordings.keys()) {
      if (this.#rewordings.size <= LONGEST_HISTORY) break;
      this.#rewordings.delete(oldestId);
    }
    this.#refresh();
  }

  clear(pluginId: string): void {
    for (const [speechId, rewording] of this.#rewordings) {
      if (rewording.pluginId === pluginId) this.#rewordings.delete(speechId);
    }
    this.#refresh();
  }

  #refresh(): void {
    this.#chatRewordings.replaceWith(new Map(Array.from(this.#rewordings, ([id, { text }]) => [id, text])));
  }
}
