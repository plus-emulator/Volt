import { WiredUIWindow, WiredUIWindowType } from '@volt/renderer';
import { LocalizeText } from '../utils/LocalizeText';

export type WiredUiDialogWindow = Extract<WiredUIWindow, { type: 0 | 1 | 2 }>;
export type WiredUiKeyboardWindow = Extract<WiredUIWindow, { type: 3 }>;
export type WiredUiCutsceneWindow = Extract<WiredUIWindow, { type: 5 }>;

export const isWiredUiDialog = (window: WiredUIWindow): window is WiredUiDialogWindow => window.type <= WiredUIWindowType.CONFIRMATION;

export const WIRED_UI_INPUT_PREFIX: Readonly<Record<number, string>> = {
    [WiredUIWindowType.NOTIFICATION]: 'notification',
    [WiredUIWindowType.WARNING]: 'warning',
    [WiredUIWindowType.CONFIRMATION]: 'confirmation',
    [WiredUIWindowType.KEYBOARD]: 'keyboard'
};

export const wiredUiInputPrefix = (window: WiredUIWindow) =>
    window.type === WiredUIWindowType.CUTSCENE ? `cutscene.${ window.windowId }` : WIRED_UI_INPUT_PREFIX[window.type];

/** A cutscene option answers to its id, or to its 1-based position when the id is empty. */
export const wiredUiCutsceneOptionName = (window: WiredUiCutsceneWindow, index: number) => window.options[index].id || String(index + 1);

/** Frame colour of the runtime window (SimpleWiredUIView.render). */
export const WIRED_UI_FRAME_COLOR: Readonly<Record<number, number>> = {
    [WiredUIWindowType.NOTIFICATION]: 0x72c681,
    [WiredUIWindowType.WARNING]: 0xffcc48,
    [WiredUIWindowType.CONFIRMATION]: 0x4da7d1,
    [WiredUIWindowType.KEYBOARD]: 0x4da7d1
};

/** An empty text shows the client default of its window type. */
export const wiredUiText = (value: string, part: 'title' | 'primary' | 'secondary', type: number) =>
    value.length ? value : LocalizeText(`wired.ui.default.${ part }.${ type }`);

/** Habbo texts write a line break as the two characters `\n`. */
export const localizeWiredUiLines = (key: string) => LocalizeText(key).replace(/\\n/g, '\n');

export const WiredUiKeyboardLayout = {
    QWERTY: 0,
    AZERTY: 1,
    QWERTZ: 2
} as const;

export const WIRED_UI_CHAT_KEY = 84;
export const WIRED_UI_WASD_KEYS: readonly number[] = [87, 65, 83, 68];
/** Up, left, down, right: the same order as `WIRED_UI_WASD_KEYS`. */
export const WIRED_UI_ARROW_KEYS: readonly number[] = [38, 37, 40, 39];
export const WIRED_UI_KEY_ROWS: readonly (readonly number[])[] = [
    [49, 50, 51, 52, 53, 54, 55, 56, 57, 48],
    [81, 87, 69, 82, 84, 89, 85, 73, 79, 80],
    [65, 83, 68, 70, 71, 72, 74, 75, 76, 13],
    [90, 88, 67, 86, 66, 78, 77, 38],
    [32, 37, 40, 39]
];
export const WIRED_UI_DEFAULT_KEYS: readonly number[] = [37, 38, 39, 40, 32];

const KEY_NAMES: Readonly<Record<number, string>> = { 13: 'enter', 32: 'space', 37: 'left', 38: 'up', 39: 'right', 40: 'down' };
const KEY_LABELS: Readonly<Record<number, string>> = { 13: 'Enter', 32: 'Space' };

/** The input name of a key, or null for a key a keyboard window cannot send (T is the chat key). */
export const wiredUiKeyInputName = (code: number): string | null => {
    if (code === WIRED_UI_CHAT_KEY) return null;
    if ((code >= 65 && code <= 90) || (code >= 48 && code <= 57)) return `key_${ String.fromCharCode(code).toLowerCase() }`;

    return KEY_NAMES[code] ? `key_${ KEY_NAMES[code] }` : null;
};

export const isWiredUiArrowKey = (code: number) => code >= 37 && code <= 40;

export const wiredUiKeyLabel = (code: number) => KEY_LABELS[code] ?? String.fromCharCode(code);

/** With WASD bound, W, A, S and D stand for the arrow keys. */
export const wiredUiArrowFor = (code: number) => {
    const index = WIRED_UI_WASD_KEYS.indexOf(code);

    return index < 0 ? code : WIRED_UI_ARROW_KEYS[index];
};

/** The code a key sends: with WASD bound, W, A, S and D send the arrows. */
export const wiredUiInputCode = (window: WiredUiKeyboardWindow, code: number) => (window.bindWasd ? wiredUiArrowFor(code) : code);

/** A key button placed on a keyboard, in pixels. */
export interface WiredUiPlacedKey {
    code: number;
    x: number;
    y: number;
    width: number;
}

/** AZERTY swaps W with Z and A with Q. QWERTZ has no swap. */
export const wiredUiKeyForLayout = (code: number, layout: number) => {
    if (layout !== WiredUiKeyboardLayout.AZERTY) return code;

    switch (code) {
        case 87: return 90;
        case 90: return 87;
        case 65: return 81;
        case 81: return 65;
        default: return code;
    }
};

export const wiredUiKeyUnits = (code: number) => (code === 32 ? 5 : code === 13 ? 2 : 1);
