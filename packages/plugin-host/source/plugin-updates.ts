import type { PluginManifest } from '@volt/plugin-api/description';
import { followNewFiles, type NewFiles } from './follow-new-files.ts';
import { loadPluginManifest } from './plugin-manifest.ts';

export interface PluginUpdate {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly newFiles: NewFiles;
}

export type UpdateListener = (pluginId: string, update: PluginUpdate | undefined) => void;

interface UpdatedPlugin {
  readonly folderUrl: string;
  readonly manifest: PluginManifest;
}

const LOST_FILE = /dynamically imported module|importing a module script failed|unable to preload css/i;

export class PluginUpdates {
  readonly #onChange: UpdateListener;
  readonly #waits = new Map<string, { readonly messages: number; readonly end: AbortController }>();

  constructor(onChange: UpdateListener) {
    this.#onChange = onChange;
  }

  follow({ folderUrl, manifest: { id, name = id } }: UpdatedPlugin, messages: number): void {
    if (this.#waits.get(id)?.messages === messages) return;
    this.forget(id);
    const end = new AbortController();
    this.#waits.set(id, { messages, end });
    followNewFiles({
      folderUrl,
      messages,
      endSignal: end.signal,
      onChange: (newFiles) => this.#onChange(id, { id, name, version: `messages ${messages}`, newFiles }),
    });
  }

  forget(id: string): void {
    const wait = this.#waits.get(id);
    if (!wait) return;
    wait.end.abort();
    this.#waits.delete(id);
    this.#onChange(id, undefined);
  }

  async isLostFile({ folderUrl, manifest }: UpdatedPlugin, error: unknown): Promise<boolean> {
    if (!LOST_FILE.test(String(error))) return false;
    const { id, name = id } = manifest;
    try {
      const { base, entry, version } = await loadPluginManifest(folderUrl);
      if (base === manifest.base && entry === manifest.entry) return false;
      this.#onChange(id, { id, name, version, newFiles: 'ready' });
      return true;
    } catch {
      return false;
    }
  }
}
