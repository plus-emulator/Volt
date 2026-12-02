import { createVoltStore } from './createVoltStore';

/** The reward track window: the id of the shown track, or null when the window is closed. The `reward_track/` link sets it. */
interface RewardTrackWindowState {
    trackId: string;
    setTrackId: (trackId: string) => void;
}

export const useRewardTrackWindowStore = createVoltStore<RewardTrackWindowState>()((set) => ({
    trackId: null,
    setTrackId: (trackId: string) => set({ trackId })
}));
