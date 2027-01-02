import { STANDARD_THEME_ID } from '@volt/plugin-api/theme-description';
import type { ThemeCode } from '@volt/plugin-host';
import { type Accessor, createSignal } from 'solid-js';
import type { WornTheme } from './wear-theme.ts';

export type CodeListener = (code: ThemeCode) => void;

export const loadThemeFiles = () => import('./wear-theme.ts');

export class Wardrobe {
  readonly hasFailed: Accessor<boolean>;
  readonly #setHasFailed: (hasFailed: boolean) => void;
  #leaving = new AbortController();
  #wornCode: ThemeCode | undefined;
  #codeListener: CodeListener | undefined;

  constructor() {
    const [hasFailed, setHasFailed] = createSignal(false);
    this.hasFailed = hasFailed;
    this.#setHasFailed = (isFailure) => void setHasFailed(isFailure);
  }

  followCode(listener: CodeListener): void {
    this.#codeListener = listener;
    if (this.#wornCode) listener(this.#wornCode);
  }

  async wear(themeId: string): Promise<void> {
    this.#leaving.abort();
    const leaving = new AbortController();
    this.#leaving = leaving;
    this.#wornCode = undefined;
    this.#setHasFailed(false);
    if (themeId === STANDARD_THEME_ID) return;
    const fail = (error: unknown): void => this.#fail(themeId, leaving, error);
    try {
      const { wearTheme } = await loadThemeFiles();
      const worn = await wearTheme(themeId, leaving.signal);
      if (worn) this.#runCode(worn, leaving.signal, fail);
    } catch (error) {
      fail(error);
    }
  }

  #runCode({ filesUrl, manifest }: WornTheme, leaveSignal: AbortSignal, onFail: (error: unknown) => void): void {
    const { entry, id, version } = manifest;
    if (entry === undefined) return;
    this.#wornCode = { id, version, entry, folderUrl: filesUrl, leaveSignal, onFail };
    this.#codeListener?.(this.#wornCode);
  }

  #fail(themeId: string, leaving: AbortController, error: unknown): void {
    reportError(new Error(`Problem in the theme ${themeId}`, { cause: error }));
    if (leaving.signal.aborted) return;
    leaving.abort();
    this.#setHasFailed(true);
  }
}
