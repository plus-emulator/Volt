import type { ThemeSettings } from '@volt/interface';
import { locateRelease } from '@volt/plugin-api/folder-manifest';
import { readThemeManifest, type StretchedPicture, type ThemeManifest } from '@volt/plugin-api/theme-description';
import { nameThemeFolder } from './name-theme-folder.ts';
import { startThemeSettings } from './start-theme-settings.ts';

export interface WornTheme {
  readonly manifest: ThemeManifest;
  readonly filesUrl: string;
  readonly settings: ThemeSettings;
}

const LONGEST_WAIT_MILLISECONDS = 10_000;

export const loadThemeManifest = async (themeId: string): Promise<ThemeManifest> => {
  const path = `${nameThemeFolder(themeId)}/theme.json`;
  const signal = AbortSignal.timeout(LONGEST_WAIT_MILLISECONDS);
  const response = await fetch(path, { cache: 'no-cache', signal });
  if (!response.ok) throw new Error(`${path} is missing, the server answered ${response.status}`);
  const manifest = readThemeManifest(path, await response.json());
  if (manifest.id !== themeId) throw new Error(`${path} has the id ${manifest.id}`);
  return manifest;
};

const setRootValue = (name: string, value: string, leaveSignal: AbortSignal): void => {
  const { style } = document.documentElement;
  style.setProperty(name, value);
  leaveSignal.addEventListener('abort', () => style.removeProperty(name), { once: true });
};

const addThemeStyles = async (url: string, leaveSignal: AbortSignal): Promise<void> => {
  const sheet = document.createElement('link');
  const { promise, reject, resolve } = Promise.withResolvers<void>();
  sheet.addEventListener('load', () => resolve());
  sheet.addEventListener('error', () => reject(new Error(`${url} did not load`)));
  sheet.rel = 'stylesheet';
  sheet.href = url;
  document.body.append(sheet);
  const leave = (): void => {
    sheet.remove();
    resolve();
  };
  leaveSignal.addEventListener('abort', leave, { once: true });
  await promise;
};

const writePicture = (filesUrl: string, picture: string | StretchedPicture): string => {
  const locate = (file: string): string => `url("${new URL(`${filesUrl}/${file}`, location.href).href}")`;
  if (typeof picture === 'string') return locate(picture);
  const widths = picture.slice.map((size) => `${size}px`).join(' ');
  return `${locate(picture.file)} ${picture.slice.join(' ')} fill/${widths}`;
};

export const wearTheme = async (themeId: string, leaveSignal: AbortSignal): Promise<WornTheme | undefined> => {
  const manifest = await loadThemeManifest(themeId);
  if (leaveSignal.aborted) return undefined;
  const filesUrl = locateRelease(nameThemeFolder(themeId), manifest.base);
  for (const [name, value] of Object.entries(manifest.values ?? {})) setRootValue(name, value, leaveSignal);
  for (const [name, picture] of Object.entries(manifest.images ?? {})) {
    setRootValue(`--${name}`, writePicture(filesUrl, picture), leaveSignal);
  }
  const settings = startThemeSettings(manifest, leaveSignal);
  await Promise.all((manifest.styles ?? []).map((path) => addThemeStyles(`${filesUrl}/${path}`, leaveSignal)));
  return { manifest, filesUrl, settings };
};
