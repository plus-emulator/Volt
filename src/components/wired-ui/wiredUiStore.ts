import {
    GetCommunication,
    GetEventDispatcher,
    GetSessionDataManager,
    IMessageEvent,
    RoomSessionEvent,
    WiredEnvironmentEvent,
    WiredUICloseEvent,
    WiredUIConfigurationEvent,
    WiredUIGetConfigurationComposer,
    WiredUIInputComposer,
    WiredUIInputResultEvent,
    WiredUIOpenConfigurationEvent,
    WiredUIShowEvent,
    WiredUIUpdateConfigurationComposer,
    WiredUIWindow,
    WiredUIWindowType
} from '@volt/renderer';
import { SendMessageComposer, wiredUiInputPrefix } from '../../api';
import { createVoltStore } from '../../state/createVoltStore';

/** A Wired UI window on screen. `pendingRequestId` is the input a dialog waits for; a waiting dialog takes no other input. */
export interface ShownWiredUiWindow {
    window: WiredUIWindow;
    pendingRequestId: number;
    /** Changes on every show, so the window opens centred again. */
    showId: number;
}

type SafetyState = 'hidden' | 'showing' | 'acknowledged';

interface WiredUiState {
    shown: readonly ShownWiredUiWindow[];
    listenedInputs: ReadonlySet<string>;
    /** A click on a room unit waits for the server's wired context menu before any menu opens. */
    requiresUserClickResponse: boolean;
    safety: SafetyState;
    editor: WiredUIWindow | null;
    requestedFurniId: number;
    savingFurniId: number;
}

const isSupported = (type: number) => (type >= WiredUIWindowType.NOTIFICATION && type <= WiredUIWindowType.KEYBOARD) || type === WiredUIWindowType.CUTSCENE;

const INITIAL: WiredUiState = {
    shown: [],
    listenedInputs: new Set(),
    requiresUserClickResponse: false,
    safety: 'hidden',
    editor: null,
    requestedFurniId: 0,
    savingFurniId: 0
};

export const useWiredUiStore = createVoltStore<WiredUiState>()(() => INITIAL);

let requestCounter = 0;
let showCounter = 0;

const update = (change: (state: WiredUiState) => Partial<WiredUiState>) => useWiredUiStore.setState(change);

const replaceShown = (furniId: number, change: ((shown: ShownWiredUiWindow) => ShownWiredUiWindow) | null) =>
    update(({ shown }) => ({
        shown: change ? shown.map((entry) => (entry.window.furniId === furniId ? change(entry) : entry)) : shown.filter((entry) => entry.window.furniId !== furniId)
    }));

export const WIRED_UI_WARNING_IGNORED_FLAG = 4;
const SAFETY_COOLDOWN_MS = 60000;
let safetyBlockedUntil = 0;

/**
 * The Room safety modal shows once per session, never when the user turned warnings off (UI flag 4), and not for a minute
 * after the user left a room while it was still open. Acknowledging it is kept in memory only.
 */
export const requestWiredUiSafety = () => {
    if (Date.now() < safetyBlockedUntil || ((GetSessionDataManager()?.uiFlags ?? 0) & WIRED_UI_WARNING_IGNORED_FLAG)) return;

    update(({ safety }) => (safety === 'hidden' ? { safety: 'showing' } : {}));
};

export const acknowledgeWiredUiSafety = () => update(() => ({ safety: 'acknowledged' }));

export const setWiredUiEnvironment = (listenedInputs: readonly string[], hasCustomInputUI: boolean, requiresUserClickResponse: boolean) => {
    update(() => ({ listenedInputs: new Set(listenedInputs), requiresUserClickResponse }));

    if (hasCustomInputUI) requestWiredUiSafety();
};

export const showWiredUiWindow = (window: WiredUIWindow) => {
    if (!isSupported(window.type)) return;
    if (window.type !== WiredUIWindowType.KEYBOARD) requestWiredUiSafety();

    const entry: ShownWiredUiWindow = { window, pendingRequestId: 0, showId: ++showCounter };

    update(({ shown }) => ({ shown: [...shown.filter((other) => other.window.furniId !== window.furniId), entry] }));
};

export const hideWiredUiWindow = (furniId: number) => replaceShown(furniId, null);

/**
 * Sends one input of a shown window. A keyboard input, or an input no wired listens to, finishes at once;
 * then a dialog hides, and any window hides on `close`. Otherwise the dialog waits for the server.
 */
export const sendWiredUiInput = (furniId: number, inputName: string) => {
    const { shown, listenedInputs } = useWiredUiStore.getState();
    const entry = shown.find((other) => other.window.furniId === furniId);

    if (!entry) return;

    const isKeyboard = entry.window.type === WiredUIWindowType.KEYBOARD;

    if (!isKeyboard && entry.pendingRequestId) return;

    const requestId = ++requestCounter;

    SendMessageComposer(new WiredUIInputComposer(furniId, requestId, inputName));

    if (isKeyboard || !listenedInputs.has(`${ wiredUiInputPrefix(entry.window) }.${ inputName }`)) {
        if (inputName === 'close' || !isKeyboard) hideWiredUiWindow(furniId);

        return;
    }

    replaceShown(furniId, (current) => ({ ...current, pendingRequestId: requestId }));
};

/** The answer to a waiting input. A cutscene hides on an accepted answer; a dialog waits for the server to close it. */
export const completeWiredUiInput = (furniId: number, requestId: number, result: number) => {
    const entry = useWiredUiStore.getState().shown.find((other) => other.window.furniId === furniId);

    if (!entry || entry.pendingRequestId !== requestId) return;

    if (entry.window.type === WiredUIWindowType.CUTSCENE && result === 0) hideWiredUiWindow(furniId);
    else replaceShown(furniId, (current) => ({ ...current, pendingRequestId: 0 }));
};

export const requestWiredUiConfiguration = (furniId: number) => {
    update(() => ({ requestedFurniId: furniId }));
    SendMessageComposer(new WiredUIGetConfigurationComposer(furniId));
};

export const openWiredUiEditor = (window: WiredUIWindow) => {
    if (window.furniId !== useWiredUiStore.getState().requestedFurniId || !isSupported(window.type)) return;

    update(() => ({ editor: window, requestedFurniId: 0, savingFurniId: 0 }));
};

export const closeWiredUiEditor = () => update(() => ({ editor: null }));

export const saveWiredUiEditor = (window: WiredUIWindow) => {
    update(() => ({ savingFurniId: window.furniId }));
    SendMessageComposer(new WiredUIUpdateConfigurationComposer(window));
};

/** True when the result belongs to the open editor. Code 0 closes the editor. */
export const finishWiredUiSave = (furniId: number, errorCode: number) => {
    const { savingFurniId, requestedFurniId } = useWiredUiStore.getState();

    if (furniId !== savingFurniId && furniId !== requestedFurniId) return false;

    update(() => ({ savingFurniId: 0, requestedFurniId: 0, ...(errorCode === 0 ? { editor: null } : {}) }));

    return true;
};

/** Leaving a room drops every window and the editor. A modal that was not acknowledged can show again, after the cooldown. */
export const clearWiredUi = () =>
    update(({ safety }) => {
        if (safety === 'showing') safetyBlockedUntil = Date.now() + SAFETY_COOLDOWN_MS;

        return { ...INITIAL, safety: safety === 'acknowledged' ? 'acknowledged' : 'hidden' };
    });

let listeningCommunication: ReturnType<typeof GetCommunication> | null = null;
let wiredUiEvents: IMessageEvent[] = [];
let isListeningForRooms = false;

/**
 * Feeds the store from the Wired UI packets for the whole session. The room entry burst carries the environment and can open a
 * window before the room widgets mount, so the listeners cannot live in the widget. A room session starts before its entry
 * request is sent, so the reset on it never drops the new room's packets.
 */
export const listenForWiredUi = () => {
    if (!isListeningForRooms) {
        GetEventDispatcher().subscribe<RoomSessionEvent>(RoomSessionEvent.ENDED, clearWiredUi);
        GetEventDispatcher().subscribe<RoomSessionEvent>(RoomSessionEvent.CREATED, clearWiredUi);
        isListeningForRooms = true;
    }

    const communication = GetCommunication();

    if (listeningCommunication === communication) return;

    if (listeningCommunication) wiredUiEvents.forEach((event) => listeningCommunication.removeMessageEvent(event));

    wiredUiEvents = [
        new WiredEnvironmentEvent((event) => {
            const parser = event.getParser();

            setWiredUiEnvironment(parser.listenedUIInputs, parser.hasCustomInputUI, parser.requiresUserClickResponse);
        }),
        new WiredUIShowEvent((event) => showWiredUiWindow(event.getParser().window)),
        new WiredUICloseEvent((event) => hideWiredUiWindow(event.getParser().furniId)),
        new WiredUIInputResultEvent((event) => completeWiredUiInput(event.getParser().furniId, event.getParser().requestId, event.getParser().result)),
        new WiredUIOpenConfigurationEvent((event) => requestWiredUiConfiguration(event.getParser().furniId)),
        new WiredUIConfigurationEvent((event) => openWiredUiEditor(event.getParser().window))
    ];
    listeningCommunication = communication;
    wiredUiEvents.forEach((event) => communication.registerMessageEvent(event));
};
