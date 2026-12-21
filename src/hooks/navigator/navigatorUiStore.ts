import {
    NavigatorAddCollapsedCategoryComposer,
    NavigatorRemoveCollapsedCategoryComposer,
    NavigatorSearchCodeViewModeComposer,
    NavigatorWindowPreferencesComposer
} from '@volt/renderer';
import { SendMessageComposer } from '../../api';
import { useRoomCreatorStore } from '../../components/navigator/views/navigatorRoomCreatorStore';
import { createVoltStore } from '../../state/createVoltStore';

const EXPANDED_RESULTS_STORAGE_KEY = 'nitro.navigator.air.expandedResults';
const NAVIGATOR_MIN_HEIGHT = 500;
const NAVIGATOR_DEFAULT_HEIGHT = 628;

type NavigatorSearchContext = { code: string; filter: string };
type NavigatorSearchRequest = NavigatorSearchContext & { refresh: boolean };

const queueSearch = (code: string, filter: string, refresh = false) => ({
    currentTabCode: code,
    currentFilter: filter,
    needsSearch: true,
    searchRequest: { code, filter, refresh }
});

const readResultCodeList = (key: string): string[] => {
    try {
        const value = JSON.parse(window.localStorage.getItem(key) ?? '[]');

        return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
    } catch {
        return [];
    }
};

const persistResultCodeList = (key: string, codes: string[]) => {
    try {
        window.localStorage.setItem(key, JSON.stringify(codes));
    } catch {}
};

export type NavigatorUiState = {
    isVisible: boolean;
    isReady: boolean;
    isCreatorOpen: boolean;
    isRoomInfoOpen: boolean;
    roomInfoEmbedExpanded: boolean;
    isRoomLinkOpen: boolean;
    isOpenSavesSearches: boolean;
    isLoading: boolean;
    needsInit: boolean;
    needsSearch: boolean;
    currentTabCode: string;
    currentFilter: string;
    searchRequest: NavigatorSearchRequest | null;
    searchHistory: NavigatorSearchContext[];
    searchHistoryCursor: number;
    isHistoryNavigation: boolean;
    searchResultVersion: number;
    windowX: number;
    windowY: number;
    windowHeight: number;
    collapsedResultCodes: string[];
    expandedResultCodes: string[];
    resultViewModes: Record<string, number>;
};

export type NavigatorUiActions = {
    show(): void;
    hide(): void;
    toggle(): void;
    openCreator(): void;
    closeCreator(): void;
    setRoomInfoOpen(open: boolean): void;
    setRoomInfoEmbedExpanded(expanded: boolean): void;
    toggleRoomInfo(): void;
    setRoomLinkOpen(open: boolean): void;
    toggleRoomLink(): void;
    toggleSavesSearches(): void;
    setLoading(loading: boolean): void;
    markReady(): void;
    markInitDone(): void;
    requestSearch(refresh?: boolean): void;
    consumeSearchRequest(): void;
    recordSearchResult(code: string, filter: string): void;
    goBack(): void;
    setTab(code: string): void;
    setFilter(value: string): void;
    setSearch(code: string, filter: string): void;
    hydrateExpandedResults(): void;
    applyServerSettings(settings: { openSearches: boolean; windowX: number; windowY: number; windowHeight: number }): void;
    persistWindowSettings(bounds: { x: number; y: number; width: number; height: number }): void;
    toggleResultCollapsed(code: string): void;
    setResultCollapsed(code: string, collapsed: boolean): void;
    setResultViewMode(code: string, mode: number): void;
    applyCollapsedCategories(codes: string[]): void;
};

export const useNavigatorUiStore = createVoltStore<NavigatorUiState & NavigatorUiActions>()((set) => ({
    isVisible: false,
    isReady: false,
    isCreatorOpen: false,
    isRoomInfoOpen: false,
    roomInfoEmbedExpanded: false,
    isRoomLinkOpen: false,
    isOpenSavesSearches: false,
    isLoading: false,
    needsInit: true,
    needsSearch: false,
    currentTabCode: '',
    currentFilter: '',
    searchRequest: null,
    searchHistory: [],
    searchHistoryCursor: -1,
    isHistoryNavigation: false,
    searchResultVersion: 0,
    windowX: 0,
    windowY: 0,
    windowHeight: NAVIGATOR_DEFAULT_HEIGHT,
    collapsedResultCodes: [],
    expandedResultCodes: [],
    resultViewModes: {},

    show: () => set({ isVisible: true }),
    hide: () => set({ isVisible: false }),
    toggle: () =>
        set((state) =>
            state.isVisible
                ? { isVisible: false }
                : { isVisible: true, ...(state.currentTabCode ? queueSearch(state.currentTabCode, state.currentFilter, true) : {}) }
        ),
    openCreator: () => {
        useRoomCreatorStore.getState().prepareForShow();
        set({ isCreatorOpen: true });
    },
    closeCreator: () => set({ isCreatorOpen: false }),
    setRoomInfoOpen: (open) => set({ isRoomInfoOpen: open }),
    setRoomInfoEmbedExpanded: (expanded) => set({ roomInfoEmbedExpanded: expanded }),
    toggleRoomInfo: () => set((s) => ({ isRoomInfoOpen: !s.isRoomInfoOpen })),
    setRoomLinkOpen: (open) => set({ isRoomLinkOpen: open }),
    toggleRoomLink: () => set((s) => ({ isRoomLinkOpen: !s.isRoomLinkOpen })),
    toggleSavesSearches: () => set((s) => ({ isOpenSavesSearches: !s.isOpenSavesSearches })),
    setLoading: (loading) => set({ isLoading: loading }),
    markReady: () => set({ isReady: true }),
    markInitDone: () => set({ needsInit: false }),
    requestSearch: (refresh = true) => set((state) => queueSearch(state.currentTabCode, state.currentFilter, refresh)),
    consumeSearchRequest: () => set({ needsSearch: false, searchRequest: null }),
    recordSearchResult: (code, filter) =>
        set((state) => {
            const searchHistory = state.isHistoryNavigation
                ? state.searchHistory
                : [...state.searchHistory.slice(0, state.searchHistoryCursor + 1), { code, filter }];

            return {
                searchHistory,
                searchHistoryCursor: state.isHistoryNavigation ? state.searchHistoryCursor : searchHistory.length - 1,
                isHistoryNavigation: false,
                searchResultVersion: state.searchResultVersion + 1
            };
        }),
    goBack: () =>
        set((state) => {
            if (state.searchHistoryCursor <= 0) return state;

            const searchHistoryCursor = state.searchHistoryCursor - 1;
            const previous = state.searchHistory[searchHistoryCursor];

            return {
                ...queueSearch(previous.code, previous.filter),
                searchHistoryCursor,
                isHistoryNavigation: true,
                isCreatorOpen: false
            };
        }),
    setTab: (code) => set({ ...queueSearch(code, ''), isCreatorOpen: false }),
    setFilter: (value) => set((state) => queueSearch(state.currentTabCode, value)),
    setSearch: (code, filter) => set({ ...queueSearch(code, filter), isCreatorOpen: false }),
    hydrateExpandedResults: () => set({ expandedResultCodes: readResultCodeList(EXPANDED_RESULTS_STORAGE_KEY) }),
    applyServerSettings: (settings) =>
        set({
            isOpenSavesSearches: settings.openSearches,
            windowX: settings.windowX,
            windowY: settings.windowY,
            windowHeight: Math.max(NAVIGATOR_MIN_HEIGHT, settings.windowHeight || NAVIGATOR_DEFAULT_HEIGHT)
        }),
    persistWindowSettings: (bounds) => {
        const state = useNavigatorUiStore.getState();
        SendMessageComposer(new NavigatorWindowPreferencesComposer(bounds.x, bounds.y, bounds.width, bounds.height, state.isOpenSavesSearches, 0));
    },
    toggleResultCollapsed: (code) =>
        set((state) => {
            const collapsed = !state.collapsedResultCodes.includes(code);
            const collapsedResultCodes = collapsed ? [...state.collapsedResultCodes, code] : state.collapsedResultCodes.filter((item) => item !== code);
            const expandedResultCodes = collapsed
                ? state.expandedResultCodes.filter((item) => item !== code)
                : [...state.expandedResultCodes.filter((item) => item !== code), code];

            persistResultCodeList(EXPANDED_RESULTS_STORAGE_KEY, expandedResultCodes);
            SendMessageComposer(collapsed ? new NavigatorAddCollapsedCategoryComposer(code) : new NavigatorRemoveCollapsedCategoryComposer(code));

            return { collapsedResultCodes, expandedResultCodes };
        }),
    setResultCollapsed: (code, collapsed) =>
        set((state) => {
            const collapsedResultCodes = collapsed
                ? [...state.collapsedResultCodes.filter((item) => item !== code), code]
                : state.collapsedResultCodes.filter((item) => item !== code);
            const expandedResultCodes = collapsed
                ? state.expandedResultCodes.filter((item) => item !== code)
                : [...state.expandedResultCodes.filter((item) => item !== code), code];

            persistResultCodeList(EXPANDED_RESULTS_STORAGE_KEY, expandedResultCodes);
            SendMessageComposer(collapsed ? new NavigatorAddCollapsedCategoryComposer(code) : new NavigatorRemoveCollapsedCategoryComposer(code));

            return { collapsedResultCodes, expandedResultCodes };
        }),
    setResultViewMode: (code, mode) =>
        set((state) => {
            const resultViewModes = { ...state.resultViewModes, [code]: mode === 1 ? 1 : 0 };

            SendMessageComposer(new NavigatorSearchCodeViewModeComposer(code, resultViewModes[code]));

            return { resultViewModes };
        }),
    applyCollapsedCategories: (codes) =>
        set((state) => ({
            collapsedResultCodes: codes,
            expandedResultCodes: state.expandedResultCodes.filter((item) => !codes.includes(item))
        }))
}));
