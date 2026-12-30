import type { ControlSources } from './hotel-controls.ts';

const readBuild = (): string => {
  const build: unknown = import.meta.env['VITE_BUILD'];
  return typeof build === 'string' ? build : 'unknown';
};

interface ClientCard {
  readonly id: string;
  readonly title: string;
  readonly text: string;
}

const showCard = ({ contributions }: ControlSources, card: ClientCard): void => {
  const close = contributions.questions.add({
    ...card,
    acceptTitle: { key: 'generic.ok' },
    declineTitle: undefined,
    field: undefined,
    onAnswer: () => close(),
  });
};

const nameFolder = (folderUrl: string): string => folderUrl.replace(/\/+$/, '').split('/').at(-1) ?? folderUrl;

export const showClientCard = (sources: ControlSources): void =>
  showCard(sources, {
    id: ':client',
    title: 'Volt 2',
    text: `The hotel client for PlusEMU.\nVersion: ${readBuild()}\nLicence: GPL-3.0`,
  });

export const showPluginCard = (sources: ControlSources): void => {
  const { pluginUrls, themes } = sources.settings;
  const plugins = pluginUrls.map(nameFolder).join(', ') || 'none';
  const themeTitles = themes.map(({ title }) => title).join(', ') || 'none';
  showCard(sources, {
    id: ':clientplugins',
    title: 'Client plugins',
    text: `Plugins: ${plugins}\nThemes: ${themeTitles}`,
  });
};
