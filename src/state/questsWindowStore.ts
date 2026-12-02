import type { QuestMessageData } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

/** The Quests window and the QuestDetails window (the quest it shows, or null). The `quests/` and `questengine/quests` links set them. */
interface QuestsWindowState {
    isVisible: boolean;
    detailsQuest: QuestMessageData;
    setVisible: (isVisible: boolean) => void;
    setDetailsQuest: (detailsQuest: QuestMessageData) => void;
}

export const useQuestsWindowStore = createVoltStore<QuestsWindowState>()((set) => ({
    isVisible: false,
    detailsQuest: null,
    setVisible: (isVisible: boolean) => set({ isVisible }),
    setDetailsQuest: (detailsQuest: QuestMessageData) => set({ detailsQuest })
}));
