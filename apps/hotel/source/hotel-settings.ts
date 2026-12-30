import type { HotelNewsColors, RecyclerSettings, Theme } from '@volt/interface';

export interface HotelSettings {
  readonly socketUrl: string;
  readonly assetUrl: string;
  readonly furnitureIconUrl: string;
  readonly imageUrl: string;
  readonly soundUrl: string;
  readonly sampleUrl: string;
  readonly pluginUrls: readonly string[];
  readonly themes: readonly Theme[];
  readonly recycler: RecyclerSettings;
  readonly logoutUrl?: string;
  readonly habboPagesUrl?: string;
  readonly hasQuests?: boolean;
  readonly hasDailyTasks?: boolean;
  readonly hotelNews?: HotelNewsColors;
}

const LONGEST_WAIT_MILLISECONDS = 30_000;
const SETTING_NAMES = ['socketUrl', 'assetUrl', 'furnitureIconUrl', 'imageUrl', 'soundUrl', 'sampleUrl'];
const OPTIONAL_SETTING_NAMES = ['logoutUrl', 'habboPagesUrl'];
const OPTIONAL_SWITCH_NAMES = ['hasQuests', 'hasDailyTasks'];
const WEB_PROTOCOLS = new Set(['http:', 'https:']);

const isWebPath = (value: unknown): boolean =>
  typeof value === 'string' &&
  URL.canParse(value, location.href) &&
  WEB_PROTOCOLS.has(new URL(value, location.href).protocol);

const isRecyclerSettings = (value: unknown): value is RecyclerSettings =>
  typeof value === 'object' &&
  value !== null &&
  'slotCount' in value &&
  typeof value.slotCount === 'number' &&
  'ducketPrice' in value &&
  typeof value.ducketPrice === 'number';

const COLOR_PATTERN = /^#[\da-f]{6}$/i;
const ETCHING_SIDES = new Set<unknown>(['top', 'bottom']);

const isColor = (value: unknown): boolean => typeof value === 'string' && COLOR_PATTERN.test(value);

const isHotelNewsColors = (value: unknown): value is HotelNewsColors =>
  typeof value === 'object' &&
  value !== null &&
  'textColor' in value &&
  isColor(value.textColor) &&
  'etchingColor' in value &&
  isColor(value.etchingColor) &&
  'etchingSide' in value &&
  ETCHING_SIDES.has(value.etchingSide);

const isOptionalNews = (value: unknown): boolean => value === undefined || isHotelNewsColors(value);

const isTextList = (value: unknown): boolean => Array.isArray(value) && value.every((text) => typeof text === 'string');

const isTheme = (value: unknown): value is Theme =>
  typeof value === 'object' &&
  value !== null &&
  'title' in value &&
  typeof value.title === 'string' &&
  'stylesheetUrl' in value &&
  typeof value.stylesheetUrl === 'string';

const hasTextsAndSwitches = (settings: ReadonlyMap<string, unknown>): boolean =>
  SETTING_NAMES.every((name) => typeof settings.get(name) === 'string') &&
  OPTIONAL_SETTING_NAMES.every((name) => ['string', 'undefined'].includes(typeof settings.get(name))) &&
  OPTIONAL_SWITCH_NAMES.every((name) => ['boolean', 'undefined'].includes(typeof settings.get(name))) &&
  (settings.get('logoutUrl') === undefined || isWebPath(settings.get('logoutUrl')));

const isHotelSettings = (value: unknown): value is HotelSettings => {
  if (typeof value !== 'object' || value === null) return false;
  const settings = new Map<string, unknown>(Object.entries(value));
  const themes = settings.get('themes');
  return (
    hasTextsAndSwitches(settings) &&
    isRecyclerSettings(settings.get('recycler')) &&
    isTextList(settings.get('pluginUrls')) &&
    Array.isArray(themes) &&
    themes.every(isTheme) &&
    isOptionalNews(settings.get('hotelNews'))
  );
};

export const loadHotelSettings = async (): Promise<HotelSettings> => {
  const response = await fetch('hotel-settings.json', { signal: AbortSignal.timeout(LONGEST_WAIT_MILLISECONDS) });
  if (!response.ok) throw new Error(`hotel-settings.json is missing, the server answered ${response.status}`);
  const settings: unknown = await response.json();
  if (!isHotelSettings(settings)) throw new Error('hotel-settings.json is incomplete');
  return settings;
};
