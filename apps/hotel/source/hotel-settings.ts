export interface HotelSettings {
  readonly socketUrl: string;
  readonly assetUrl: string;
  readonly furnitureIconUrl: string;
  readonly imageUrl: string;
  readonly soundUrl: string;
  readonly sampleUrl: string;
  readonly pluginUrls: readonly string[];
}

const SETTING_NAMES = ['socketUrl', 'assetUrl', 'furnitureIconUrl', 'imageUrl', 'soundUrl', 'sampleUrl'];

const isHotelSettings = (value: unknown): value is HotelSettings => {
  if (typeof value !== 'object' || value === null) return false;
  const settings = new Map<string, unknown>(Object.entries(value));
  const pluginUrls = settings.get('pluginUrls');
  return (
    SETTING_NAMES.every((name) => typeof settings.get(name) === 'string') &&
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
