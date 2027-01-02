import { namePluginValues } from '@volt/plugin-api/description';

const INSTALL_PREFIX = 'plugin-install.';
const PURGE_PREFIX = 'plugin-purge.';

export interface PurgedPlugin {
  readonly id: string;
  readonly install: number;
}

const readNumber = (name: string): number => Number(localStorage.getItem(name) ?? 0);

const removeValues = (id: string): void => {
  const prefix = namePluginValues(id);
  for (const name of Object.keys(localStorage)) if (name.startsWith(prefix)) localStorage.removeItem(name);
};

export const rememberInstall = (id: string, install: number | undefined): void => {
  const knownInstall = readNumber(`${INSTALL_PREFIX}${id}`);
  if (install === undefined || install <= knownInstall) return;
  if (knownInstall > 0) removeValues(id);
  localStorage.setItem(`${INSTALL_PREFIX}${id}`, String(install));
};

export const purgeValues = ({ id, install }: PurgedPlugin): void => {
  if (readNumber(`${PURGE_PREFIX}${id}`) >= install) return;
  if (readNumber(`${INSTALL_PREFIX}${id}`) <= install) removeValues(id);
  localStorage.setItem(`${PURGE_PREFIX}${id}`, String(install));
};
