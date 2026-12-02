import { IWiredTransactionInfo } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

export interface WiredTransactionLogsData {
    listType: number;
    listId: number;
    totalLogs: number;
    page: number;
    logs: IWiredTransactionInfo[];
}

/** The page the transaction logs window shows. A full page of logs opens the window (asked for by the room chest and the wired tools); `close` clears it. */
interface WiredTransactionLogsState {
    data: WiredTransactionLogsData | null;
    setData: (data: WiredTransactionLogsData) => void;
    close: () => void;
}

export const useWiredTransactionLogsStore = createVoltStore<WiredTransactionLogsState>()((set) => ({
    data: null,
    setData: (data) => set({ data }),
    close: () => set({ data: null })
}));
