import type { PluginStorage } from '@volt/plugin-api';
import { namePluginValues } from '@volt/plugin-api/description';

const attempt = <Outcome>(work: () => Outcome, fallback: Outcome): Outcome => {
  try {
    return work();
  } catch {
    return fallback;
  }
};

const readStored = (name: string): unknown => {
  const text = localStorage.getItem(name);
  return text === null ? undefined : JSON.parse(text);
};

export const createPluginStorage = (pluginId: string): PluginStorage => {
  const prefix = namePluginValues(pluginId);
  const nameEntry = (key: string): string => `${prefix}${key}`;
  return {
    listKeys: () =>
      attempt(() => Object.keys(localStorage), [])
        .filter((name) => name.startsWith(prefix))
        .map((name) => name.slice(prefix.length)),
    read: (key, isValue) => {
      const value = attempt(() => readStored(nameEntry(key)), undefined);
      return isValue(value) ? value : undefined;
    },
    write: (key, value) =>
      attempt(() => {
        if (value === undefined) localStorage.removeItem(nameEntry(key));
        else localStorage.setItem(nameEntry(key), JSON.stringify(value));
        return true;
      }, false),
    forget: (key) => attempt(() => localStorage.removeItem(nameEntry(key)), undefined),
  };
};
