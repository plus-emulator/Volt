import type { PluginManifest } from '@volt/plugin-api/description';
import { createRoot } from 'solid-js';
import { createPluginApi, type HostSources } from './create-plugin-api.ts';
import { type LoadedPlugin, loadPlugin } from './load-plugin.ts';
import { type ServerPart, ServerPartConnection, type ServerPartSources } from './server-part-connection.ts';
import { purgeValues, type PurgedPlugin, rememberInstall } from './installed-values.ts';
import { PluginRun } from './plugin-run.ts';
import { PluginUpdates, type UpdateListener } from './plugin-updates.ts';
import { runContained } from './run-contained.ts';
import type { SharedWordings } from './plugin-wordings.ts';
import { SpeechRewordings } from './speech-rewordings.ts';
import { TextReplacements } from './text-replacements.ts';
import { runTheme, type ThemeCode } from './run-theme.tsx';

const CLIENT_ONLY_START = 0;

interface PluginOptions extends Omit<HostSources, keyof SharedWordings>, ServerPartSources {
  readonly folderUrls: readonly string[];
  readonly purgedPlugins: readonly PurgedPlugin[];
  readonly onProblem: (folderUrl: string, error: unknown) => void;
  readonly onUpdate: UpdateListener;
}

export interface PluginHost {
  readonly runTheme: (code: ThemeCode) => void;
}

class PluginShelf {
  readonly #options: PluginOptions;
  readonly #sources: HostSources;
  readonly #connection: ServerPartConnection;
  readonly #loadedPlugins = new Map<string, LoadedPlugin>();
  readonly #claimedFolders = new Map<string, string>();
  readonly #runs = new Map<string, { readonly run: PluginRun; readonly start: number }>();
  readonly #ranPlugins = new Set<string>();
  readonly #updates: PluginUpdates;
  #serverParts: ReadonlyMap<string, ServerPart> = new Map();

  constructor(options: PluginOptions) {
    this.#options = options;
    const { chatRewordings, textReplacing } = options.contributions;
    this.#sources = {
      ...options,
      speechRewordings: new SpeechRewordings(chatRewordings),
      textReplacements: new TextReplacements(textReplacing),
    };
    this.#updates = new PluginUpdates(options.onUpdate);
    this.#connection = new ServerPartConnection(options, (serverParts) => {
      this.#serverParts = serverParts;
      for (const plugin of this.#loadedPlugins.values()) this.#follow(plugin);
    });
  }

  runTheme(code: ThemeCode): void {
    void runTheme(code, this.#sources, this.#connection);
  }

  async add(folderUrl: string): Promise<void> {
    try {
      const plugin = await loadPlugin(folderUrl, ({ id }) => this.#claim(id, folderUrl));
      const { id, install } = plugin.manifest;
      rememberInstall(id, install);
      this.#loadedPlugins.set(id, plugin);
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

  #followUpdate(loaded: LoadedPlugin): void {
    const { id, messages } = loaded.manifest;
    const serverMessages = this.#serverParts.get(id)?.messages;
    const isOutdated = messages !== undefined && serverMessages !== undefined && serverMessages !== messages;
    if (isOutdated && this.#ranPlugins.has(id)) this.#updates.follow(loaded, serverMessages);
    else this.#updates.forget(id);
  }

  #follow(loaded: LoadedPlugin): void {
    const { id } = loaded.manifest;
    this.#followUpdate(loaded);
    const start = this.#findStart(loaded.manifest);
    const known = this.#runs.get(id);
    if (known?.start === start) return;
    known?.run.stop();
    this.#runs.delete(id);
    if (start !== undefined) this.#start(loaded, start);
  }

  async #report(loaded: LoadedPlugin, kind: string, error: unknown): Promise<void> {
    const { folderUrl, manifest } = loaded;
    if (await this.#updates.isLostFile(loaded, error)) return;
    this.#options.onProblem(folderUrl, error);
    if (manifest.messages !== undefined) this.#connection.reportError(manifest.id, kind, error);
  }

  #start(loaded: LoadedPlugin, start: number): void {
    const { id, version } = loaded.manifest;
    this.#ranPlugins.add(id);
    createRoot((dispose) => {
      const run = new PluginRun({
        id,
        version,
        onStop: dispose,
        onError: (kind, error) => void this.#report(loaded, kind, error),
      });
      this.#runs.set(id, { run, start });
      runContained(run, () => void this.#activate(loaded, run, start));
    });
  }

  async #activate({ filesUrl, manifest, plugin }: LoadedPlugin, run: PluginRun, start: number): Promise<void> {
    const { id, messages, texts, version } = manifest;
    try {
      await plugin.activate(
        createPluginApi(run, this.#sources, { folderUrl: filesUrl, texts, connection: this.#connection }),
      );
      if (messages !== undefined && !run.isStopped) this.#connection.reportReady({ id, messages, start }, version);
    } catch (error) {
      run.crash('activate', error);
    }
  }
}

export const startPlugins = (options: PluginOptions): PluginHost => {
  for (const purgedPlugin of options.purgedPlugins) purgeValues(purgedPlugin);
  const shelf = new PluginShelf(options);
  for (const folderUrl of options.folderUrls) void shelf.add(folderUrl);
  return { runTheme: (code) => shelf.runTheme(code) };
};
