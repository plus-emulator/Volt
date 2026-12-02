import type { VoltSettingsEvent } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

export type UserSettingsSection = 'audio' | 'chat' | 'other' | 'wordfilter';

export const USER_SETTINGS_SECTIONS: readonly UserSettingsSection[] = ['audio', 'chat', 'other', 'wordfilter'];

const CLOSED: Record<UserSettingsSection, boolean> = { audio: false, chat: false, other: false, wordfilter: false };

/** The settings of the player that the hotel sends at login, and which settings windows are open. */
interface UserSettingsState {
    open: Readonly<Record<UserSettingsSection, boolean>>;
    settings: VoltSettingsEvent | null;
    onlineIndicatorPreference: number | null;
    setOpen: (change: (open: Readonly<Record<UserSettingsSection, boolean>>) => Record<UserSettingsSection, boolean>) => void;
    closeAll: () => void;
    setSettings: (settings: VoltSettingsEvent) => void;
    setOnlineIndicatorPreference: (value: number) => void;
}

export const useUserSettingsStore = createVoltStore<UserSettingsState>()((set) => ({
    open: CLOSED,
    settings: null,
    onlineIndicatorPreference: null,
    setOpen: (change) => set((state) => ({ open: change(state.open) })),
    closeAll: () => set({ open: CLOSED }),
    setSettings: (settings) => set({ settings }),
    setOnlineIndicatorPreference: (onlineIndicatorPreference) => set({ onlineIndicatorPreference })
}));
