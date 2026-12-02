import { createVoltStore } from './createVoltStore';

/** The games window (SnowStorm `games_main`). The link `games/toggle` opens and closes it; a new lobby opens it and the game start closes it. */
interface GameCenterWindowState {
    isMainVisible: boolean;
    setIsMainVisible: (isMainVisible: boolean) => void;
}

export const useGameCenterWindowStore = createVoltStore<GameCenterWindowState>()((set) => ({
    isMainVisible: false,
    setIsMainVisible: (isMainVisible) => set({ isMainVisible })
}));
