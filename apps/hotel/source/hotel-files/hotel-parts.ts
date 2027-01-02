import { isFolderId } from '@volt/plugin-api/folder-manifest';
import { isListOf, isMissingOr, isNumber, isRecordOf, isText, isTrueOrFalse } from '@volt/world';

interface PurgedPlugin {
  readonly id: string;
  readonly install: number;
}

interface PartSettings {
  readonly 'plugins.enabled': readonly string[] | undefined;
  readonly 'plugins.purged': readonly PurgedPlugin[] | undefined;
  readonly 'theme.active': string | undefined;
  readonly 'theme.choices': readonly string[] | undefined;
  readonly 'theme.standard': boolean | undefined;
  readonly 'marketplace.revision': number | undefined;
  readonly 'marketplace.notify': boolean | undefined;
  readonly 'marketplace.launchUrl': string | undefined;
}

export interface HotelParts {
  readonly pluginIds: readonly string[];
  readonly purgedPlugins: readonly PurgedPlugin[];
  readonly activeThemeId: string | undefined;
  readonly themeIds: readonly string[];
  readonly hasStandardTheme: boolean;
  readonly revision: number | undefined;
  readonly isTellingPlayers: boolean;
  readonly launchUrl: string | undefined;
}

const isThemeChoice = (value: unknown): value is string => value === '' || isFolderId(value);

const isPartSettings = isRecordOf<PartSettings>({
  'plugins.enabled': isMissingOr(isListOf(isFolderId)),
  'plugins.purged': isMissingOr(isListOf(isRecordOf<PurgedPlugin>({ id: isFolderId, install: isNumber }))),
  'theme.active': isMissingOr(isThemeChoice),
  'theme.choices': isMissingOr(isListOf(isFolderId)),
  'theme.standard': isMissingOr(isTrueOrFalse),
  'marketplace.revision': isMissingOr(isNumber),
  'marketplace.notify': isMissingOr(isTrueOrFalse),
  'marketplace.launchUrl': isMissingOr(isText),
});

const readLaunchUrl = (address: string | undefined): string | undefined => {
  if (!address || !URL.canParse(address)) return undefined;
  const { href, password, protocol, username } = new URL(address);
  const isSafe = (protocol === 'https:' || protocol === 'http:') && username === '' && password === '';
  return isSafe ? href : undefined;
};

export const readHotelParts = (settings: unknown): HotelParts | undefined => {
  if (!isPartSettings(settings)) return undefined;
  return {
    pluginIds: settings['plugins.enabled'] ?? [],
    purgedPlugins: settings['plugins.purged'] ?? [],
    activeThemeId: settings['theme.active'] || undefined,
    themeIds: settings['theme.choices'] ?? [],
    hasStandardTheme: settings['theme.standard'] ?? true,
    revision: settings['marketplace.revision'],
    isTellingPlayers: settings['marketplace.notify'] ?? true,
    launchUrl: readLaunchUrl(settings['marketplace.launchUrl']),
  };
};
