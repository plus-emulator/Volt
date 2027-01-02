import { KEEP_ORIGINALS, type TextReplacing } from '@volt/interface';
import { isReplaceable, isReplacementFor } from './check-replacement.ts';

const BATCH_MILLISECONDS = 250;
const LARGEST_BATCH = 2000;
const MOST_TEXTS = 20_000;

interface MissingWatcher {
  readonly known: Set<string>;
  readonly onMissing: (texts: readonly string[]) => void;
}

export class TextReplacements {
  readonly #replacing: TextReplacing;
  readonly #replacementsByPlugin = new Map<string, Map<string, string>>();
  readonly #watchers = new Map<string, MissingWatcher>();
  readonly #missing = new Set<string>();

  constructor(replacing: TextReplacing) {
    this.#replacing = replacing;
  }

  watchMissing(pluginId: string, onMissing: MissingWatcher['onMissing']): () => void {
    const watcher = { known: new Set<string>(), onMissing };
    this.#watchers.set(pluginId, watcher);
    this.#refresh();
    return () => {
      if (this.#watchers.get(pluginId) !== watcher) return;
      this.#watchers.delete(pluginId);
      this.#refresh();
    };
  }

  replace(pluginId: string, replacements: ReadonlyMap<string, string>): void {
    const accepted = [...replacements].filter(
      ([source, replacement]) => isReplaceable(source) && isReplacementFor(source, replacement),
    );
    if (accepted.length === 0) return;
    const known = this.#replacementsByPlugin.get(pluginId) ?? new Map<string, string>();
    for (const [source, replacement] of accepted) {
      known.delete(source);
      known.set(source, replacement);
    }
    for (const source of known.keys()) {
      if (known.size <= MOST_TEXTS) break;
      known.delete(source);
    }
    this.#replacementsByPlugin.set(pluginId, known);
    this.#refresh();
  }

  clear(pluginId: string): void {
    this.#replacementsByPlugin.delete(pluginId);
    this.#watchers.get(pluginId)?.known.clear();
    this.#refresh();
  }

  #refresh(): void {
    const isUsed = this.#watchers.size > 0 || this.#replacementsByPlugin.size > 0;
    this.#replacing.replaceWith(isUsed ? { show: this.#show, search: this.#search } : KEEP_ORIGINALS);
  }

  #find(text: string): string | undefined {
    for (const replacements of this.#replacementsByPlugin.values()) {
      const replacement = replacements.get(text);
      if (replacement !== undefined) return replacement;
    }
    return undefined;
  }

  readonly #show = (text: string): string => {
    const replacement = this.#find(text);
    if (replacement === undefined) this.#noteMissing(text);
    return replacement ?? text;
  };

  readonly #search = (text: string): string => [this.#find(text) ?? [], text].flat().join('\n').toLowerCase();

  #noteMissing(text: string): void {
    const isNews = this.#watchers.values().some(({ known }) => !known.has(text));
    if (!isNews || this.#missing.has(text) || this.#missing.size >= MOST_TEXTS) return;
    this.#missing.add(text);
    if (this.#missing.size === 1) setTimeout(this.#report, BATCH_MILLISECONDS);
  }

  readonly #report = (): void => {
    const missing = [...this.#missing];
    this.#missing.clear();
    for (const { known, onMissing } of this.#watchers.values()) {
      const news = missing.filter((text) => !known.has(text));
      if (known.size + news.length > MOST_TEXTS) known.clear();
      for (const text of news) known.add(text);
      const reported = news.filter(isReplaceable);
      for (let start = 0; start < reported.length; start += LARGEST_BATCH) {
        onMissing(reported.slice(start, start + LARGEST_BATCH));
      }
    }
  };
}
