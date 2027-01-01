import type { RecyclerSettings, Theme } from '@volt/interface';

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
  readonly faqUrl?: string;
  readonly botHelpUrl?: string;
  readonly habboPagesUrl?: string;
  readonly hasQuests?: boolean;
  readonly hasDailyTasks?: boolean;
  readonly ducketLimit?: number;
  readonly hotelNews?: unknown;
}

const LONGEST_WAIT_MILLISECONDS = 30_000;
const SETTING_NAMES = ['socketUrl', 'assetUrl', 'furnitureIconUrl', 'imageUrl', 'soundUrl', 'sampleUrl'];
const OPTIONAL_SETTING_NAMES = ['logoutUrl', 'faqUrl', 'botHelpUrl', 'habboPagesUrl'];
const OPTIONAL_SWITCH_NAMES = ['hasQuests', 'hasDailyTasks'];
const MOST_RECYCLER_SLOTS = 8;
const WEB_PROTOCOLS = new Set(['http:', 'https:']);

const isWebPath = (value: unknown): boolean =>
  typeof value === 'string' &&
  URL.canParse(value, location.href) &&
  WEB_PROTOCOLS.has(new URL(value, location.href).protocol);

const isSlotCount = (value: unknown): boolean =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MOST_RECYCLER_SLOTS;

const isRecyclerSettings = (value: unknown): value is RecyclerSettings =>
  typeof value === 'object' &&
  value !== null &&
  'slotCount' in value &&
  isSlotCount(value.slotCount) &&
  'ducketPrice' in value &&
  typeof value.ducketPrice === 'number';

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
  ['number', 'undefined'].includes(typeof settings.get('ducketLimit')) &&
  (settings.get('logoutUrl') === undefined || isWebPath(settings.get('logoutUrl')));

const isHotelSettings = (value: unknown): value is HotelSettings => {
  if (typeof value !== 'object' || value === null) return false;
  const settings = new Map<string, unknown>(Object.entries(value));
  const pluginUrls = settings.get('pluginUrls');
  const themes = settings.get('themes');
  return (
    hasTextsAndSwitches(settings) &&
    isRecyclerSettings(settings.get('recycler')) &&
    Array.isArray(pluginUrls) &&
    pluginUrls.every((url) => typeof url === 'string') &&
    Array.isArray(themes) &&
    themes.every(isTheme)
  );
};

export const loadHotelSettings = async (): Promise<HotelSettings> => {
  const response = await fetch('hotel-settings.json', { signal: AbortSignal.timeout(LONGEST_WAIT_MILLISECONDS) });
  if (!response.ok) throw new Error(`hotel-settings.json is missing, the server answered ${response.status}`);
  const settings: unknown = await response.json();
  if (!isHotelSettings(settings)) throw new Error('hotel-settings.json is incomplete');
  return settings;
};
