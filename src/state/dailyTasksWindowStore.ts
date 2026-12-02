import { createVoltStore } from './createVoltStore';

/** The daily tasks window: open or closed. The `dailytasks/` link sets it. */
interface DailyTasksWindowState {
    isVisible: boolean;
    setVisible: (isVisible: boolean) => void;
    toggle: () => void;
}

export const useDailyTasksWindowStore = createVoltStore<DailyTasksWindowState>()((set) => ({
    isVisible: false,
    setVisible: (isVisible: boolean) => set({ isVisible }),
    toggle: () => set((state) => ({ isVisible: !state.isVisible }))
}));
