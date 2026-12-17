import { InputHTMLAttributes, useMemo } from 'react';
import type { ChatFieldKey, ChatFieldPopup, ChatFieldState } from '../../packages/plugin-sdk';
import { createVoltStore } from '../state/createVoltStore';

/** True when the handler used the key. It never throws. */
export type ChatFieldKeyHandler = (key: ChatFieldKey) => boolean;

interface PopupMark {
    owner: string;
    popup: ChatFieldPopup;
}

interface ChatFieldStore {
    /** The chat input of the room writes these. */
    state: ChatFieldState;
    input: HTMLInputElement | null;
    setText: (text: string) => void;
    /** Plugins write these. The first handler that uses a key wins, so they stay in the order they were added. */
    keyHandlers: readonly ChatFieldKeyHandler[];
    /** The newest mark is the one the field shows. */
    popups: readonly PopupMark[];
}

const NO_FIELD: ChatFieldState = Object.freeze({ text: '', focused: false });
const setNoText = () => {};

const useChatField = createVoltStore<ChatFieldStore>()(() => ({ state: NO_FIELD, input: null, setText: setNoText, keyHandlers: [], popups: [] }));

/** The chat input calls this after each change. `input` is null while there is no chat field. */
export const publishChatField = (input: HTMLInputElement | null, text: string, focused: boolean, setText: (text: string) => void) =>
    useChatField.setState((current) => {
        const state = input ? { text, focused } : NO_FIELD;
        const isSame = current.state.text === state.text && current.state.focused === state.focused;

        return { state: isSame ? current.state : Object.freeze(state), input, setText: input ? setText : setNoText };
    });

export const clearChatField = () => publishChatField(null, '', false, setNoText);

export const useChatFieldState = () => useChatField((store) => store.state);

export const setChatFieldText = (text: string) => useChatField.getState().setText(text);

/** The room's chat input, or null while there is none. */
export const getChatFieldInput = () => useChatField.getState().input;

const KEYS: ReadonlySet<string> = new Set<ChatFieldKey['key']>(['ArrowUp', 'ArrowDown', 'Tab', 'Enter', 'Escape']);
const decisions = new WeakMap<KeyboardEvent, boolean>();

/**
 * Asks the key handlers about a key in the chat field, once for each event. A used key gets `preventDefault()`,
 * and every listener of Volt that can act on such a key ignores a key with `defaultPrevented`.
 */
export const takeChatFieldKey = (event: KeyboardEvent) => {
    const decision = decisions.get(event);

    if (decision !== undefined) return decision;

    const { input, keyHandlers } = useChatField.getState();
    let isTaken = false;

    if (
        keyHandlers.length &&
        input &&
        event.target === input &&
        KEYS.has(event.key) &&
        !event.isComposing &&
        event.keyCode !== 229 &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey
    ) {
        const key: ChatFieldKey = Object.freeze({ key: event.key as ChatFieldKey['key'], shiftKey: event.shiftKey, text: input.value });

        isTaken = keyHandlers.some((handler) => handler(key));
    }

    if (isTaken) event.preventDefault();

    decisions.set(event, isTaken);

    return isTaken;
};

// The window gets a key before every other element, so the handlers run before the key listeners of Volt.
const onKeyDown = (event: KeyboardEvent) => {
    takeChatFieldKey(event);
};

export const addChatFieldKeyHandler = (handler: ChatFieldKeyHandler) => {
    useChatField.setState((store) => ({ keyHandlers: [...store.keyHandlers, handler] }));
    window.addEventListener('keydown', onKeyDown, true);

    return () => {
        useChatField.setState((store) => ({ keyHandlers: store.keyHandlers.filter((other) => other !== handler) }));

        if (!useChatField.getState().keyHandlers.length) window.removeEventListener('keydown', onKeyDown, true);
    };
};

export const setChatFieldPopup = (owner: string, popup: ChatFieldPopup | null) =>
    useChatField.setState((store) => {
        const newest = store.popups.at(-1);

        if (popup && newest?.owner === owner && newest.popup.listId === popup.listId && newest.popup.activeId === popup.activeId) return store;

        const others = store.popups.filter((mark) => mark.owner !== owner);

        return { popups: popup ? [...others, { owner, popup }] : others };
    });

/** The combobox state of the chat input while a plugin takes keys or shows a list. Without such a plugin it adds nothing. */
export const useChatFieldAria = (): InputHTMLAttributes<HTMLInputElement> => {
    const hasKeyHandlers = useChatField((store) => store.keyHandlers.length > 0);
    const popup = useChatField((store) => store.popups.at(-1)?.popup ?? null);

    return useMemo(() => {
        if (!hasKeyHandlers && !popup) return {};

        return {
            role: 'combobox',
            'aria-autocomplete': 'list',
            'aria-expanded': !!popup,
            'aria-controls': popup?.listId,
            'aria-activedescendant': popup?.activeId || undefined
        };
    }, [hasKeyHandlers, popup]);
};
