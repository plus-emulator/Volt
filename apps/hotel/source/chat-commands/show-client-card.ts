import type { ControlSources } from '../controls/hotel-controls.ts';

const readPageMark = (name: string): string =>
  document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)?.content ?? 'unknown';

const CLIENT_TEXT = [
  'Volt v2 is the web client for PlusEMU. It runs in the browser on a computer, a tablet and a phone.',
  '',
  'It is written from the ground up, with its own WebGL2 room renderer and an interface that follows the official Habbo client.',
  '',
  `Version: ${readPageMark('version')} (build ${readPageMark('build')})`,
  'Licence: GPL-3.0 (open source)',
  'github.com/plus-emulator/Volt',
].join('\n');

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
  showCard(sources, { id: ':volt', title: 'Volt v2', text: CLIENT_TEXT });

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
