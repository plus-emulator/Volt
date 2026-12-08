import { GetConfiguration } from '@volt/renderer';
import { createVoltStore } from '../state/createVoltStore';
import { fetchJson, isValidThemeId, LOAD_TIME_LIMIT_MS } from './loading';

/** The pick of the player for the standard look of Volt. */
export const STANDARD_THEME = 'standard';

/** The pick is kept per device, so Volt knows it before the login and a theme never shows up late over the standard look. */
const CHOICE_KEY = 'volt.theme.choice';

/** The dark mode switch, kept per device like the pick. It holds for every theme with a dark look. */
const DARK_KEY = 'volt.theme.dark';

/** The glass clarity of the player, from 0 (clear) to 100 (frosted), kept per device like the pick. */
const GLASS_KEY = 'volt.theme.glass';

/** The clarity of the standard glass of a theme. */
export const STANDARD_GLASS = 50;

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
    /** True while the running theme has a dark look. Only then the settings show the dark mode switch. */
    hasDarkMode: boolean;
    /** The dark mode switch of the player. */
    darkMode: boolean;
    /** True while the running theme has glass with a clarity setting. Only then the settings show the clarity slider. */
    hasGlassClarity: boolean;
    /** The glass clarity of the player, from 0 (clear) to 100 (frosted). */
    glass: number;
}

export const useThemeChoice = createVoltStore<ThemeChoiceState>()(() => ({
    options: [],
    current: STANDARD_THEME,
    notice: null,
    hasDarkMode: false,
    darkMode: false,
    hasGlassClarity: false,
    glass: STANDARD_GLASS
}));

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

const readStorage = (key = CHOICE_KEY) => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};

export const storeThemeChoice = (id: string) => {
    try {
        localStorage.setItem(CHOICE_KEY, id);
    } catch {}
};

/** `theme.standard` in ui-config.json: false when players may not pick the standard look. Volt still falls back to it when a theme fails. */
export const readStandardOffered = () => GetConfiguration().getValue<unknown>('theme.standard', true) !== false;

/** The looks a player may pick: the standard look when offered, each theme of `theme.choices`, and the default theme of the hotel. Empty when `theme.choices` is empty. */
export const offeredLooks = (choices: readonly string[], hotelDefault: string | null, standardOffered: boolean) => {
    if (!choices.length) return [];

    const ids = hotelDefault && !choices.includes(hotelDefault) ? [...choices, hotelDefault] : [...choices];

    return standardOffered ? [STANDARD_THEME, ...ids] : ids;
};

/** The stored pick when the hotel still offers it. A pick that the hotel no longer offers is dropped. */
export const takeStoredChoice = (offered: readonly string[]) => {
    const stored = readStorage();

    if (stored === null) return null;

    if (offered.includes(stored)) return stored;

    try {
        localStorage.removeItem(CHOICE_KEY);
    } catch {}

    console.info(`[theme] the stored theme choice "${stored}" is no longer offered by the hotel`);

    return null;
};

/** Shows the option list of the offered looks. With one look or none there is nothing to pick, so the settings have no theme option. The names come from theme.json. */
export const offerThemes = (offered: readonly string[], current: string, deployBaseUrl: string) => {
    if (offered.length < 2) return;

    useThemeChoice.setState({ options: offered.map((id) => ({ id, name: id === STANDARD_THEME ? 'Standard' : id })), current });

    for (const id of offered.filter((id) => id !== STANDARD_THEME))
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

/** Sets the colour scheme attribute on the page root: dark while the running theme has a dark look and the player turned it on. */
const applyColorScheme = () => {
    const root = document.documentElement;
    const { hasDarkMode, darkMode } = useThemeChoice.getState();

    if (hasDarkMode && darkMode) root.dataset.voltColorScheme = 'dark';
    else delete root.dataset.voltColorScheme;
};

/** Reads the stored dark mode switch. startTheme calls it before a theme loads. */
export const readDarkModeChoice = () => {
    useThemeChoice.setState({ darkMode: readStorage(DARK_KEY) === 'on' });
};

/** Marks whether the running theme has a dark look. startTheme calls it before the theme CSS loads, so a dark theme never paints light first. */
export const setThemeHasDarkMode = (hasDarkMode: boolean) => {
    useThemeChoice.setState({ hasDarkMode });
    applyColorScheme();
};

/** Turns the dark mode on or off for this device. It applies at once. */
export const pickDarkMode = (on: boolean) => {
    try {
        localStorage.setItem(DARK_KEY, on ? 'on' : 'off');
    } catch {}

    useThemeChoice.setState({ darkMode: on });
    applyColorScheme();
};

const clampGlass = (value: number) => (Number.isFinite(value) ? Math.round(Math.max(0, Math.min(100, value))) : STANDARD_GLASS);

/** Sets `--volt-glass-frost` on the page root, from 0 to 1, while the running theme has a glass clarity setting. */
const applyGlass = () => {
    const root = document.documentElement;
    const { hasGlassClarity, glass } = useThemeChoice.getState();

    if (hasGlassClarity) root.style.setProperty('--volt-glass-frost', String(glass / 100));
    else root.style.removeProperty('--volt-glass-frost');
};

/** Reads the stored glass clarity. startTheme calls it before a theme loads. */
export const readGlassChoice = () => {
    const stored = readStorage(GLASS_KEY);

    useThemeChoice.setState({ glass: stored === null ? STANDARD_GLASS : clampGlass(Number(stored)) });
};

/** Marks whether the running theme has a glass clarity setting. startTheme calls it before the theme CSS loads. */
export const setThemeHasGlassClarity = (hasGlassClarity: boolean) => {
    useThemeChoice.setState({ hasGlassClarity });
    applyGlass();
};

/** Sets the glass clarity for this device, from 0 (clear) to 100 (frosted). It applies at once. */
export const pickGlass = (value: number) => {
    const glass = clampGlass(value);

    try {
        localStorage.setItem(GLASS_KEY, String(glass));
    } catch {}

    useThemeChoice.setState({ glass });
    applyGlass();
};
