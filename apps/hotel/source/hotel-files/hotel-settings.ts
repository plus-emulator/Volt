import type { NewsColors, RecyclerSettings } from '@volt/interface';
import { type HotelParts, readHotelParts } from './hotel-parts.ts';
import { type Check, isCount, isOptional } from './setting-checks.ts';

export interface HotelSettings {
  readonly socketUrl: string;
  readonly assetUrl: string;
  readonly furnitureIconUrl: string;
  readonly imageUrl: string;
  readonly soundUrl: string;
  readonly sampleUrl: string;
  readonly pluginUrls?: readonly string[];
  readonly recycler: RecyclerSettings;
  readonly logoutUrl?: string;
  readonly faqUrl?: string;
  readonly botHelpUrl?: string;
  readonly habboPagesUrl?: string;
  readonly hasQuests?: boolean;
  readonly hasDailyTasks?: boolean;
  readonly hasGroupBlocking?: boolean;
  readonly isCitizenshipPromoted?: boolean;
  readonly ducketLimit?: number;
  readonly respectRefillPrice?: number;
  readonly hotelNews?: NewsColors;
  readonly campaigns?: object;
}

export interface LoadedSettings {
  readonly settings: HotelSettings;
  readonly hotelParts: HotelParts;
}

const LONGEST_WAIT_MILLISECONDS = 30_000;
const MOST_RECYCLER_SLOTS = 8;
const WEB_PROTOCOLS = ['http:', 'https:'];
const SOCKET_PROTOCOLS = [...WEB_PROTOCOLS, 'ws:', 'wss:'];
const COLOR_PATTERN = /^#[\da-f]{6}$/i;
const ETCHING_SIDES = new Set<unknown>(['top', 'bottom']);

const isAddressWith =
  (protocols: readonly string[]): Check =>
  (value) => {
    if (typeof value !== 'string' || !URL.canParse(value, location.href)) return false;
    const { password, protocol, username } = new URL(value, location.href);
    return protocols.includes(protocol) && username === '' && password === '';
  };

const isWebAddress = isAddressWith(WEB_PROTOCOLS);

const isSwitch: Check = (value) => typeof value === 'boolean';

const isColor: Check = (value) => typeof value === 'string' && COLOR_PATTERN.test(value);

const isRecyclerSettings: Check = (value) =>
  typeof value === 'object' &&
  value !== null &&
  'slotCount' in value &&
  isCount(value.slotCount) &&
  value.slotCount >= 1 &&
  value.slotCount <= MOST_RECYCLER_SLOTS &&
  'ducketPrice' in value &&
  isCount(value.ducketPrice);

const isNewsColors: Check = (value) =>
  typeof value === 'object' &&
  value !== null &&
  'textColor' in value &&
  isColor(value.textColor) &&
  'etchingColor' in value &&
  isColor(value.etchingColor) &&
  'etchingSide' in value &&
  ETCHING_SIDES.has(value.etchingSide);

const SETTING_CHECKS: Readonly<Record<keyof HotelSettings, Check>> = {
  socketUrl: isAddressWith(SOCKET_PROTOCOLS),
  assetUrl: isWebAddress,
  furnitureIconUrl: isWebAddress,
  imageUrl: isWebAddress,
  soundUrl: isWebAddress,
  sampleUrl: isWebAddress,
  pluginUrls: isOptional((value) => Array.isArray(value) && value.every(isWebAddress)),
  recycler: isRecyclerSettings,
  logoutUrl: isOptional(isWebAddress),
  faqUrl: isOptional(isWebAddress),
  botHelpUrl: isOptional(isWebAddress),
  habboPagesUrl: isOptional(isWebAddress),
  hasQuests: isOptional(isSwitch),
  hasDailyTasks: isOptional(isSwitch),
  hasGroupBlocking: isOptional(isSwitch),
  isCitizenshipPromoted: isOptional(isSwitch),
  ducketLimit: isOptional(isCount),
  respectRefillPrice: isOptional(isCount),
  hotelNews: isOptional(isNewsColors),
  campaigns: isOptional((value) => typeof value === 'object' && value !== null),
};

const findFault = (value: unknown): string | undefined => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return 'the file must hold one object';
  const settings = new Map<string, unknown>(Object.entries(value));
  const wrongName = Object.entries(SETTING_CHECKS).find(([name, isRight]) => !isRight(settings.get(name)))?.[0];
  return wrongName && `the setting "${wrongName}" is missing or wrong, see docs/hotel-setup.md`;
};

const isHotelSettings = (value: unknown): value is HotelSettings => findFault(value) === undefined;

const loadSettingsFile = async (cache: RequestCache): Promise<unknown> => {
  const signal = AbortSignal.timeout(LONGEST_WAIT_MILLISECONDS);
  const response = await fetch('hotel-settings.json', { cache, signal });
  if (!response.ok) throw new Error(`hotel-settings.json is missing, the server answered ${response.status}`);
  const settings: unknown = await response.json().catch((cause: unknown) => {
    throw new Error(`hotel-settings.json: ${String(cause)}`, { cause });
  });
  return settings;
};

const readParts = (settings: unknown): HotelParts => {
  const hotelParts = readHotelParts(settings);
  if (!hotelParts) throw new Error('hotel-settings.json: a setting of the plugins, themes or marketplace is wrong');
  return hotelParts;
};

export const loadHotelParts = async (): Promise<HotelParts> => readParts(await loadSettingsFile('no-cache'));

export const loadHotelSettings = async (): Promise<LoadedSettings> => {
  const settings = await loadSettingsFile('default');
  if (!isHotelSettings(settings)) throw new Error(`hotel-settings.json: ${findFault(settings)}`);
  return { settings, hotelParts: readParts(settings) };
};
