export interface HotelSettings {
  readonly socketUrl: string;
  readonly assetUrl: string;
  readonly furnitureIconUrl: string;
}

const isHotelSettings = (value: unknown): value is HotelSettings =>
  typeof value === 'object' &&
  value !== null &&
  'socketUrl' in value &&
  typeof value.socketUrl === 'string' &&
  'assetUrl' in value &&
  typeof value.assetUrl === 'string' &&
  'furnitureIconUrl' in value &&
  typeof value.furnitureIconUrl === 'string';

export const loadHotelSettings = async (): Promise<HotelSettings> => {
  const response = await fetch('hotel-settings.json');
  const settings: unknown = await response.json();
  if (!isHotelSettings(settings)) throw new Error('hotel-settings.json is incomplete');
  return settings;
};
