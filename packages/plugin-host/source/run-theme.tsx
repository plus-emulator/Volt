import { type Component, createRoot, Errored, Loading } from 'solid-js';
import type { ReplacedPart } from '@volt/interface';
import type { ThemeApi } from '@volt/plugin-api';
import { createPluginApi, type HostSources, type PluginFiles } from './create-plugin-api.ts';
import { loadTheme } from './load-plugin.ts';
import { PluginRun } from './plugin-run.ts';
import { runContained } from './run-contained.ts';
import type { ServerPartConnection } from './server-part-connection.ts';

export interface ThemeCode {
  readonly id: string;
  readonly version: string;
  readonly folderUrl: string;
  readonly entry: string;
  readonly leaveSignal: AbortSignal;
  readonly onFail: (error: unknown) => void;
}

const protectReplacement =
  (run: PluginRun, Replacement: Component<ReplacedPart>): Component<ReplacedPart> =>
  (props) => (
    <Errored
      fallback={(error) => {
        run.crash('render', error());
        return undefined;
      }}
    >
      <Loading>
        <Replacement {...props} />
      </Loading>
    </Errored>
  );

const createThemeApi = (run: PluginRun, sources: HostSources, files: PluginFiles): ThemeApi => ({
  ...createPluginApi(run, sources, files),
  replacePart: (name, component) =>
    run.keep(
      sources.contributions.partReplacements.add({
        id: `${run.id}.${name}`,
        name,
        component: protectReplacement(run, component),
      }),
    ),
});

export const runTheme = async (
  code: ThemeCode,
  sources: HostSources,
  connection: ServerPartConnection,
): Promise<void> => {
  const { entry, folderUrl, id, leaveSignal, onFail, version } = code;
  try {
    const theme = await loadTheme(`${folderUrl}/${entry}`);
    if (leaveSignal.aborted) return;
    createRoot((dispose) => {
      const run = new PluginRun({
        id: `theme.${id}`,
        version,
        onStop: dispose,
        onError: (_kind, error) => onFail(error),
      });
      leaveSignal.addEventListener('abort', () => run.stop(), { once: true });
      const activate = async (): Promise<void> => {
        try {
          await theme.activate(createThemeApi(run, sources, { folderUrl, texts: {}, connection }));
        } catch (error) {
          run.crash('activate', error);
        }
      };
      runContained(run, () => void activate());
    });
  } catch (error) {
    onFail(error);
  }
};
