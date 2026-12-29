import type { PluginStorage } from '@volt/plugin-api';

export const createPluginStorage = (pluginId: string): PluginStorage => {
  const prefix = `plugin.${pluginId}.`;
  const nameEntry = (key: string): string => `${prefix}${key}`;
  return {
    listKeys: () =>
      Object.keys(localStorage)
        .filter((name) => name.startsWith(prefix))
        .map((name) => name.slice(prefix.length)),
    read: (key, isValue) => {
      const text = localStorage.getItem(nameEntry(key));
      const value: unknown = text === null ? undefined : JSON.parse(text);
      return isValue(value) ? value : undefined;
    },
    write: (key, value) => {
      try {
        localStorage.setItem(nameEntry(key), JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    forget: (key) => localStorage.removeItem(nameEntry(key)),
  };
};
