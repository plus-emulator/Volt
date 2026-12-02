import { useSyncExternalStore } from 'react';
import { isThemeLookActive, subscribeThemeLook } from './themeImages';

/** `isThemeLookActive` for a part that draws from it: the part renders again when a player picks a theme while the client runs. */
export const useThemeLookActive = () => useSyncExternalStore(subscribeThemeLook, isThemeLookActive, () => false);
