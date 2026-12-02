import { GetConfiguration } from '@volt/renderer';
import { createVoltStore } from '../state/createVoltStore';
import { fetchJson, isValidThemeId, LOAD_TIME_LIMIT_MS } from './loading';

/** The pick of the player for the standard look of Volt. */
export const STANDARD_THEME = 'standard';

/** The pick is kept per device, so Volt knows it before the login and a theme never shows up late over the standard look. */
const CHOICE_KEY = 'volt.theme.choice';

export interface ThemeOption {
    /** A theme id, or `standard`. */
    id: string;
    name: string;
}

interface ThemeChoiceState {
    /** Empty when the hotel offers no choice. Then the settings have no theme option. */
    options: readonly ThemeOption[];
    /** The id of the option that is picked now. */
    current: string;
    /** A text for the player when the picked theme failed, or a note in safe mode. */
    notice: string | null;
}

export const useThemeChoice = createVoltStore<ThemeChoiceState>()(() => ({ options: [], current: STANDARD_THEME, notice: null }));

/** `theme.choices` in ui-config.json: the themes a player may pick. */
export const readThemeChoices = (): string[] => {
    const value = GetConfiguration().getValue<unknown>('theme.choices', []);

    if (!Array.isArray(value)) {
        console.error('[theme] theme.choices must be a list of theme ids');
        return [];
    }

    return [...new Set(value)].filter((id) => {
        if (isValidThemeId(id)) return true;

        console.error(`[theme] "${String(id)}" in theme.choices is not a valid theme id`);
        return false;
    });
};

const readStorage = () => {
    try {
        return localStorage.getItem(CHOICE_KEY);
    } catch {
        return null;
    }
};

export const storeThemeChoice = (id: string) => {
    try {
        localStorage.setItem(CHOICE_KEY, id);
    } catch {}
};

/** The stored pick when the hotel still offers it. A pick that the hotel no longer offers is dropped. */
export const takeStoredChoice = (choices: readonly string[]) => {
    const stored = readStorage();

    if (stored === null) return null;

    if (choices.length && (stored === STANDARD_THEME || choices.includes(stored))) return stored;

    try {
        localStorage.removeItem(CHOICE_KEY);
    } catch {}

    console.info(`[theme] the stored theme choice "${stored}" is no longer offered by the hotel`);

    return null;
};

/** Shows the option list: the standard look, each theme of `theme.choices`, and the default theme of the hotel. The names come from theme.json. */
export const offerThemes = (choices: readonly string[], hotelDefault: string | null, current: string, deployBaseUrl: string) => {
    if (!choices.length) return;

    const ids = hotelDefault && !choices.includes(hotelDefault) ? [...choices, hotelDefault] : [...choices];
    useThemeChoice.setState({ options: [{ id: STANDARD_THEME, name: 'Standard' }, ...ids.map((id) => ({ id, name: id }))], current });

    for (const id of ids)
        fetchJson(new URL(`themes/${id}/theme.json`, deployBaseUrl).href, AbortSignal.timeout(LOAD_TIME_LIMIT_MS))
            .then((manifest) => {
                if (typeof manifest?.name !== 'string' || !manifest.name) return;

                useThemeChoice.setState((state) => ({ options: state.options.map((option) => (option.id === id ? { ...option, name: manifest.name } : option)) }));
            })
            .catch(() => {});
};

let switcher: ((id: string) => void) | null = null;

/** startTheme gives the function that takes back the running theme and applies another one. */
export const setThemeSwitcher = (switchTo: (id: string) => void) => (switcher = switchTo);

/** Picks a theme, or `standard`, for this device. It applies at once. Ids that the hotel does not offer are ignored. */
export const pickTheme = (id: string) => {
    if (!useThemeChoice.getState().options.some((option) => option.id === id)) {
        console.warn(`[theme] the hotel does not offer the theme "${id}"`);
        return;
    }

    switcher?.(id);
};
