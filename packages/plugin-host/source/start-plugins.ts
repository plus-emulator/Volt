import type { PluginManifest } from '@volt/plugin-api/description';
import { createRoot } from 'solid-js';
import { createPluginApi, type HostSources } from './create-plugin-api.ts';
import { type LoadedPlugin, loadPlugin } from './load-plugin.ts';
import { type ServerPart, ServerPartConnection, type ServerPartSources } from './server-part-connection.ts';
import { PluginRun } from './plugin-run.ts';
import { runContained } from './run-contained.ts';

const CLIENT_ONLY_START = 0;

interface PluginOptions extends HostSources, ServerPartSources {
  readonly folderUrls: readonly string[];
  readonly onProblem: (folderUrl: string, error: unknown) => void;
}

class PluginShelf {
  readonly #options: PluginOptions;
  readonly #connection: ServerPartConnection;
  readonly #loadedPlugins = new Map<string, LoadedPlugin>();
  readonly #claimedFolders = new Map<string, string>();
  readonly #runs = new Map<string, { readonly run: PluginRun; readonly start: number }>();
  #serverParts: ReadonlyMap<string, ServerPart> = new Map();

  constructor(options: PluginOptions) {
    this.#options = options;
    this.#connection = new ServerPartConnection(options, (serverParts) => {
      this.#serverParts = serverParts;
      for (const plugin of this.#loadedPlugins.values()) this.#follow(plugin);
    });
  }

  async add(folderUrl: string): Promise<void> {
    try {
      const plugin = await loadPlugin(folderUrl, ({ id }) => this.#claim(id, folderUrl));
      this.#loadedPlugins.set(plugin.manifest.id, plugin);
      this.#follow(plugin);
    } catch (error) {
      this.#options.onProblem(folderUrl, error);
    }
  }

  #claim(id: string, folderUrl: string): void {
    const claimedFolder = this.#claimedFolders.get(id);
    if (claimedFolder) throw new Error(`The plugins ${claimedFolder} and ${folderUrl} both use the id ${id}`);
    this.#claimedFolders.set(id, folderUrl);
  }

  #findStart({ id, messages }: PluginManifest): number | undefined {
    if (messages === undefined) return CLIENT_ONLY_START;
    const serverPart = this.#serverParts.get(id);
    return serverPart?.messages === messages ? serverPart.start : undefined;
  }

  #follow(loaded: LoadedPlugin): void {
    const { id } = loaded.manifest;
    const start = this.#findStart(loaded.manifest);
    const known = this.#runs.get(id);
    if (known?.start === start) return;
    known?.run.stop();
    this.#runs.delete(id);
    if (start !== undefined) this.#start(loaded, start);
  }

  #start(loaded: LoadedPlugin, start: number): void {
    const { folderUrl, manifest } = loaded;
    const { id, messages, version } = manifest;
    createRoot((dispose) => {
      const run = new PluginRun({
        id,
        version,
        onStop: dispose,
        onError: (kind, error) => {
          this.#options.onProblem(folderUrl, error);
          if (messages !== undefined) this.#connection.reportError(id, kind, error);
        },
      });
      this.#runs.set(id, { run, start });
      runContained(run, () => void this.#activate(loaded, run, start));
    });
  }

  async #activate({ folderUrl, manifest, plugin }: LoadedPlugin, run: PluginRun, start: number): Promise<void> {
    const { id, messages, texts, version } = manifest;
    try {
      await plugin.activate(createPluginApi(run, this.#options, { folderUrl, texts, connection: this.#connection }));
      if (messages !== undefined && !run.isStopped) this.#connection.reportReady({ id, messages, start }, version);
    } catch (error) {
      run.crash('activate', error);
    }
  }
}

export const startPlugins = (options: PluginOptions): void => {
  const shelf = new PluginShelf(options);
  for (const folderUrl of options.folderUrls) void shelf.add(folderUrl);
};
