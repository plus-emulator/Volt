import { addStylesheet } from './add-stylesheet.ts';

interface PanelSource {
  readonly subscribe: (listener: () => void) => () => void;
}

export const addPanelArt = <Source extends PanelSource>(
  source: Source,
  hasPanel: (source: Source) => boolean,
  url: string,
): void => {
  const stop = source.subscribe(() => {
    if (!hasPanel(source)) return;
    stop();
    addStylesheet(url);
  });
};
