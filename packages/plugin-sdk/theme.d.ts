import type { ContractVersion, PartName, SlicedThemeImageName, ThemeImageName, ThemeValueName } from './contract/names';

export type { ContractVersion, PartName, SlicedThemeImageName, ThemeImageName, ThemeValueName };

/** The border sizes of a sliced image in pixels: top, right, bottom, left. */
export type ImageSlice = [top: number, right: number, bottom: number, left: number];

/**
 * A file in the theme folder for a named image. An image of the size of the standard image needs only the file.
 * A sliced image of another size also gives its border sizes. The other images keep the size of the standard image.
 */
export type ThemeImageFile<Name extends ThemeImageName = ThemeImageName> =
    | string
    | (Name extends SlicedThemeImageName ? { file: string; slice?: ImageSlice } : { file: string });

/** The values of a theme: contract values by name, and plugin values (`--<plugin id>-<word>`). */
export type ThemeValues = { [Name in ThemeValueName]?: string } & { [name: `--${string}`]: string };

/** The theme.json file of a theme folder `themes/<id>/`. */
export interface VoltThemeManifest {
    /** The folder name: 3 to 24 lower-case letters and digits, starting with a letter. A hyphen may join two words, as in `liquid-glass`. */
    id: string;
    name?: string;
    version?: string;
    authors?: string[];
    /** The contract version the theme is made for, such as "1.0". */
    contract: ContractVersion | `${number}.${number}`;
    /**
     * Level 1: values for the named CSS variables of Volt, and for the values that plugins declare, such as `--battlepass-gold`.
     * They are set on the page root.
     */
    values?: ThemeValues;
    /** @deprecated Rename it to `values`. Volt still reads it, with a warning. */
    tokens?: ThemeValues;
    /** Level 2: files for the named images. */
    images?: { [Name in ThemeImageName]?: ThemeImageFile<Name> };
    /**
     * Level 3: CSS files. They load outside every CSS layer, so a normal rule wins over Volt and plugin CSS.
     * A Volt or plugin rule with `!important` wins over a theme rule with `!important` outside the layers.
     * To win over such a rule, write the rule with `!important` inside `@layer volt-theme-force { ... }`.
     * Select the public part names, such as `[data-volt-part='window-header']`, not the classes of Volt.
     */
    styles?: string[];
    /** Level 4: the theme code. */
    entry?: string;
    /**
     * True when the theme has a dark look. The settings then show the switch "Dark mode". While the player has it on,
     * Volt sets `data-volt-color-scheme="dark"` on `<html>` before the theme CSS loads, so theme CSS selects
     * `html[data-volt-color-scheme='dark']`. Contract 1.2 or newer.
     */
    darkMode?: boolean;
    /**
     * True when the theme has glass that can be clearer or more frosted. The settings then show the slider "Glass clarity".
     * Volt sets `--volt-glass-frost` on `<html>`, from 0 (clear) to 1 (frosted), and 0.5 for the standard glass.
     * Use it with a fallback: `var(--volt-glass-frost, 0.5)`. Contract 1.2 or newer.
     */
    glassClarity?: boolean;
}
