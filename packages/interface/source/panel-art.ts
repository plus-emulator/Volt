import { createContext, useContext } from 'solid-js';

export const PanelArtLoader = createContext<(name: string) => void>(() => undefined);

export const loadPanelArt = (...names: readonly string[]): void => {
  const load = useContext(PanelArtLoader);
  for (const name of names) load(name);
};
