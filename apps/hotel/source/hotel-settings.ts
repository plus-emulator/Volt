export interface HotelSettings {
  readonly socketUrl: string;
  readonly assetUrl: string;
}

const isHotelSettings = (value: unknown): value is HotelSettings =>
  typeof value === 'object' &&
  value !== null &&
  'socketUrl' in value &&
  typeof value.socketUrl === 'string' &&
  'assetUrl' in value &&
  typeof value.assetUrl === 'string';

export const loadHotelSettings = async (): Promise<HotelSettings> => {
  const response = await fetch('hotel-settings.json');
  const settings: unknown = await response.json();
  if (!isHotelSettings(settings)) throw new Error('hotel-settings.json needs a socketUrl and an assetUrl');
  return settings;
};
