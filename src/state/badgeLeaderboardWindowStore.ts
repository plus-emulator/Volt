import { createVoltStore } from './createVoltStore';

export interface BadgeLeaderboardRequest {
    type: number;
    rarity: number;
    page: number;
}

/**
 * The badge leaderboard window and the board asked for (a link, the menu or the pager). `version` goes up on each new
 * request, so the window loads again. `lastFetchAt` is when the data last arrived; the `refresh` link sets it to 0.
 */
interface BadgeLeaderboardWindowState {
    isVisible: boolean;
    request: BadgeLeaderboardRequest;
    version: number;
    isMenuOpen: boolean;
    lastFetchAt: number;
    /** Native showBadgeLeaderboard(type, rarity, page): opening, switching category and paging. */
    show: (type: number, rarity: number, page: number) => void;
    setVisible: (isVisible: boolean) => void;
    toggle: () => void;
    refresh: () => void;
    setMenuOpen: (value: boolean | ((isMenuOpen: boolean) => boolean)) => void;
    setLastFetchAt: (lastFetchAt: number) => void;
}

export const useBadgeLeaderboardWindowStore = createVoltStore<BadgeLeaderboardWindowState>()((set) => ({
    isVisible: false,
    request: { type: 0, rarity: -1, page: 0 },
    version: 0,
    isMenuOpen: false,
    lastFetchAt: 0,
    show: (type: number, rarity: number, page: number) =>
        set((state) => ({ request: { type, rarity, page }, isMenuOpen: false, isVisible: true, version: state.version + 1 })),
    setVisible: (isVisible: boolean) => set({ isVisible }),
    toggle: () => set((state) => ({ isVisible: !state.isVisible })),
    refresh: () => set((state) => ({ lastFetchAt: 0, version: state.version + 1 })),
    setMenuOpen: (value) => set((state) => ({ isMenuOpen: typeof value === 'function' ? value(state.isMenuOpen) : value })),
    setLastFetchAt: (lastFetchAt: number) => set({ lastFetchAt })
}));
