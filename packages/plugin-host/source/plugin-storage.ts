import type { PluginStorage } from '@volt/plugin-api';

export const createPluginStorage = (pluginId: string): PluginStorage => {
  const nameEntry = (key: string): string => `plugin.${pluginId}.${key}`;
  return {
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
