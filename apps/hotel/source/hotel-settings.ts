import type { RecyclerSettings } from '@volt/interface';

export interface HotelSettings {
  readonly socketUrl: string;
  readonly assetUrl: string;
  readonly furnitureIconUrl: string;
  readonly imageUrl: string;
  readonly soundUrl: string;
  readonly sampleUrl: string;
  readonly pluginUrls: readonly string[];
  readonly recycler: RecyclerSettings;
}

const SETTING_NAMES = ['socketUrl', 'assetUrl', 'furnitureIconUrl', 'imageUrl', 'soundUrl', 'sampleUrl'];

const isRecyclerSettings = (value: unknown): value is RecyclerSettings =>
  typeof value === 'object' &&
  value !== null &&
  'slotCount' in value &&
  typeof value.slotCount === 'number' &&
  'ducketPrice' in value &&
  typeof value.ducketPrice === 'number';

const isHotelSettings = (value: unknown): value is HotelSettings => {
  if (typeof value !== 'object' || value === null) return false;
  const settings = new Map<string, unknown>(Object.entries(value));
  const pluginUrls = settings.get('pluginUrls');
  return (
    SETTING_NAMES.every((name) => typeof settings.get(name) === 'string') &&
    isRecyclerSettings(settings.get('recycler')) &&
    Array.isArray(pluginUrls) &&
    pluginUrls.every((url) => typeof url === 'string')
  );
};

export const loadHotelSettings = async (): Promise<HotelSettings> => {
  const response = await fetch('hotel-settings.json');
  const settings: unknown = await response.json();
  if (!isHotelSettings(settings)) throw new Error('hotel-settings.json is incomplete');
  return settings;
};
