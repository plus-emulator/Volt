import type { PluginStorage } from '@volt/plugin-api';

const readStored = (text: string | null): unknown => {
  try {
    return text === null ? undefined : JSON.parse(text);
  } catch {
    return undefined;
  }
};

export const createPluginStorage = (pluginId: string): PluginStorage => {
  const prefix = `plugin.${pluginId}.`;
  const nameEntry = (key: string): string => `${prefix}${key}`;
  return {
    listKeys: () =>
      Object.keys(localStorage)
        .filter((name) => name.startsWith(prefix))
        .map((name) => name.slice(prefix.length)),
    read: (key, isValue) => {
      const value = readStored(localStorage.getItem(nameEntry(key)));
      return isValue(value) ? value : undefined;
    },
    write: (key, value) => {
      try {
        if (value === undefined) localStorage.removeItem(nameEntry(key));
        else localStorage.setItem(nameEntry(key), JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    forget: (key) => localStorage.removeItem(nameEntry(key)),
  };
};
