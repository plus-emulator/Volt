export interface HotelSettings {
  readonly socketUrl: string;
  readonly assetUrl: string;
  readonly furnitureIconUrl: string;
  readonly imageUrl: string;
}

const SETTING_NAMES = ['socketUrl', 'assetUrl', 'furnitureIconUrl', 'imageUrl'];

const isHotelSettings = (value: unknown): value is HotelSettings =>
  typeof value === 'object' &&
  value !== null &&
  SETTING_NAMES.every((name) => typeof new Map<string, unknown>(Object.entries(value)).get(name) === 'string');

export const loadHotelSettings = async (): Promise<HotelSettings> => {
  const response = await fetch('hotel-settings.json');
  const settings: unknown = await response.json();
  if (!isHotelSettings(settings)) throw new Error('hotel-settings.json is incomplete');
  return settings;
};
