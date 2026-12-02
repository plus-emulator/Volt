import { createVoltStore } from './createVoltStore';

/** The chat history window: open or closed. The `chat-history/` link sets it. */
interface ChatHistoryWindowState {
    isVisible: boolean;
    setVisible: (isVisible: boolean) => void;
    toggle: () => void;
}

export const useChatHistoryWindowStore = createVoltStore<ChatHistoryWindowState>()((set) => ({
    isVisible: false,
    setVisible: (isVisible: boolean) => set({ isVisible }),
    toggle: () => set((state) => ({ isVisible: !state.isVisible }))
}));
