import { GetSessionDataManager } from '@volt/renderer';
import { useSyncExternalStore } from 'react';

/** The stick is shown unless the player turned it off. Only "off" is stored, under the player's id, so each account on a device keeps its own choice. */
const KEY_PREFIX = 'volt.walk-stick.';
const HIDDEN = 'off';

const listeners = new Set<() => void>();

const currentUserId = () => {
    try {
        return GetSessionDataManager()?.userId ?? 0;
    } catch {
        return 0;
    }
};

const keyOf = (userId: number) => `${KEY_PREFIX}${userId}`;

/** True when the movement joystick should show for this player. Without a player id it shows. */
export const ReadWalkStickShown = (userId: number = currentUserId()) => {
    if (!userId) return true;

    try {
        return localStorage.getItem(keyOf(userId)) !== HIDDEN;
    } catch {
        return true;
    }
};

/** Shows or hides the movement joystick for this player on this device. It applies at once. */
export const SetWalkStickShown = (shown: boolean, userId: number = currentUserId()) => {
    if (userId) {
        try {
            if (shown) localStorage.removeItem(keyOf(userId));
            else localStorage.setItem(keyOf(userId), HIDDEN);
        } catch {}
    }

    listeners.forEach((listener) => listener());
};

const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(KEY_PREFIX)) listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
    if (!listeners.size) window.addEventListener('storage', onStorage);
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
        if (!listeners.size) window.removeEventListener('storage', onStorage);
    };
};

export const useWalkStickShown = () =>
    useSyncExternalStore(
        subscribe,
        () => ReadWalkStickShown(),
        () => true
    );
