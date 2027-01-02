import type { ControlSources } from '../controls/hotel-controls.ts';

const readVersion = (): string => document.querySelector<HTMLMetaElement>('meta[name="version"]')?.content ?? 'unknown';

const CLIENT_LINKS = [
  { title: 'GitHub', address: 'https://github.com/plus-emulator/Volt' },
  { title: 'Discord', address: 'https://discord.gg/D7B42G7Rxk' },
] as const;

interface ClientCard {
  readonly id: string;
  readonly title: string;
  readonly text: string;
  readonly links?: typeof CLIENT_LINKS;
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
    id: ':volt',
    title: 'Volt v2',
    text: `Volt is an open source hotel client.\nVersion ${readVersion()}`,
    links: CLIENT_LINKS,
  });

export const showPluginCard = (sources: ControlSources): void => {
  const { hotelParts, settings, theme } = sources;
  const pluginNames = [...hotelParts.pluginIds, ...(settings.pluginUrls ?? []).map(nameFolder)];
  const plugins = pluginNames.join(', ') || 'none';
  const themes = theme.themeIds.join(', ');
  showCard(sources, {
    id: ':clientplugins',
    title: 'Client plugins',
    text: `Plugins: ${plugins}\nThemes: ${themes}`,
  });
};
