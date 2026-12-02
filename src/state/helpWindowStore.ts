import { createVoltStore } from './createVoltStore';

/** The help window opened by the `help/` link. A report from `useHelp` opens it as well. */
interface HelpWindowState {
    isVisible: boolean;
    setVisible: (isVisible: boolean) => void;
    toggleVisible: () => void;
}

export const useHelpWindowStore = createVoltStore<HelpWindowState>()((set) => ({
    isVisible: false,
    setVisible: (isVisible: boolean) => set((state) => (state.isVisible === isVisible ? state : { isVisible })),
    toggleVisible: () => set((state) => ({ isVisible: !state.isVisible }))
}));
