import { createVoltStore } from './createVoltStore';

export interface HabboPageContent {
    dimensions: { width: number; height: number } | null;
    header: string;
    markup: string;
}

/** The shown Habbo page (null when closed) and the page request in flight. The `habbopages/<path>` link loads a page. */
interface HabboPagesState {
    page: HabboPageContent;
    request: AbortController;
    setPage: (page: HabboPageContent) => void;
    /** Stops the request in flight and keeps the new one (or none). */
    replaceRequest: (request: AbortController) => void;
    close: () => void;
}

export const useHabboPagesStore = createVoltStore<HabboPagesState>()((set, get) => ({
    page: null,
    request: null,
    setPage: (page: HabboPageContent) => set({ page }),
    replaceRequest: (request: AbortController) => {
        get().request?.abort();
        set({ request });
    },
    close: () => {
        get().request?.abort();
        set({ request: null, page: null });
    }
}));
