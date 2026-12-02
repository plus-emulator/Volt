import { GuideSessionState } from '../api/guide-tool/GuideSessionState';
import type { GuideToolMessageGroup } from '../api/guide-tool/GuideToolMessageGroup';
import { createVoltStore } from './createVoltStore';

/** The guide tool: its window, the guide's duty status and the help session the server runs. */
export interface GuideToolState {
    isVisible: boolean;
    /** The window title. It is null at start, and the window then shows the guide tool title. */
    headerText: string | null;
    noCloseButton: boolean;
    sessionState: string;
    isOnDuty: boolean;
    helpersOnDuty: number;
    guidesOnDuty: number;
    guardiansOnDuty: number;
    helpRequestDescription: string | null;
    helpRequestAverageTime: number;
    ongoingUserId: number;
    ongoingUsername: string | null;
    ongoingFigure: string | null;
    ongoingIsTyping: boolean;
    ongoingMessageGroups: GuideToolMessageGroup[];
}

export const useGuideToolStore = createVoltStore<GuideToolState>()(() => ({
    isVisible: false,
    headerText: null,
    noCloseButton: false,
    sessionState: GuideSessionState.GUIDE_TOOL_MENU,
    isOnDuty: false,
    helpersOnDuty: 0,
    guidesOnDuty: 0,
    guardiansOnDuty: 0,
    helpRequestDescription: null,
    helpRequestAverageTime: 0,
    ongoingUserId: 0,
    ongoingUsername: null,
    ongoingFigure: null,
    ongoingIsTyping: false,
    ongoingMessageGroups: []
}));
