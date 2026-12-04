import { useSyncExternalStore } from 'react';
import { getThemeImagesRevision, subscribeThemeImages } from './themeImages';

/** For a part that reads `getThemeImage`: the part renders again when a player picks another theme while the client runs. */
export const useThemeImagesRevision = () => useSyncExternalStore(subscribeThemeImages, getThemeImagesRevision, () => 0);
