import type { CampaignCalendarData } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

/** The campaign calendar: its data (pushed once at login) and if the window is open. The `openView/calendar` link opens it. */
interface CampaignCalendarState {
    calendarData: CampaignCalendarData;
    isCalendarOpen: boolean;
    setCalendarData: (calendarData: CampaignCalendarData) => void;
    setCalendarOpen: (isCalendarOpen: boolean) => void;
}

export const useCampaignCalendarStore = createVoltStore<CampaignCalendarState>()((set) => ({
    calendarData: null,
    isCalendarOpen: false,
    setCalendarData: (calendarData: CampaignCalendarData) => set({ calendarData }),
    setCalendarOpen: (isCalendarOpen: boolean) => set({ isCalendarOpen })
}));
