import type { IVariableLeaderboardDescriptor, IVariableLeaderboardLocation } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

/**
 * The leaderboard a wired editor is changing. The board in the room shows the editor's settings and can be dragged; a new location goes back
 * to the editor through moveTo. overlayInstanceId 0 is a box that is not published yet.
 */
export interface IVariableLeaderboardEdit {
    descriptor: IVariableLeaderboardDescriptor;
    moveTo: (location: IVariableLeaderboardLocation) => void;
}

interface VariableLeaderboardEditState {
    edit: IVariableLeaderboardEdit | null;
    setEdit: (edit: IVariableLeaderboardEdit | null) => void;
}

export const useVariableLeaderboardEditStore = createVoltStore<VariableLeaderboardEditState>()((set) => ({
    edit: null,
    setEdit: (edit) => set({ edit })
}));
