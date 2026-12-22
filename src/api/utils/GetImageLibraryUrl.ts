import { GetConfigurationValue } from '../volt';

/** Hotels write `image.library.url` with or without a slash at the end, and paths with or without one at the start. */
export const GetImageLibraryUrl = (path: string): string =>
    `${GetConfigurationValue<string>('image.library.url', '').replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
