/** The border sizes of a sliced image in pixels: top, right, bottom, left, as in `border-image-slice`. */
export type ImageSlice = readonly [top: number, right: number, bottom: number, left: number];

interface ThemeImageDefinition {
    /** The CSS variable on the page root that holds the image. Sliced images also have `<variable>-slice` and `<variable>-width`. */
    readonly variable: `--volt-image-${string}`;
    /** The border sizes of the standard image. Only a sliced image takes border sizes from a theme. */
    readonly slice?: ImageSlice;
}

/**
 * The images that a theme replaces by name in `images` of theme.json. This list is part of the contract.
 * Buttons draw their hover, pressed and disabled images with the border sizes of their normal image.
 */
export const THEME_IMAGES = {
    'window.frame': { variable: '--volt-image-window-frame', slice: [33, 10, 10, 10] },
    'window.frame.base': { variable: '--volt-image-window-frame-base', slice: [33, 10, 10, 10] },
    'window.header': { variable: '--volt-image-window-header', slice: [0, 0, 0, 0] },
    'window.close': { variable: '--volt-image-window-close' },
    'window.close.hover': { variable: '--volt-image-window-close-hover' },
    'window.close.pressed': { variable: '--volt-image-window-close-pressed' },
    'tab.left': { variable: '--volt-image-tab-left' },
    'tab.middle': { variable: '--volt-image-tab-middle' },
    'tab.right': { variable: '--volt-image-tab-right' },
    'tab.hover.left': { variable: '--volt-image-tab-hover-left' },
    'tab.hover.middle': { variable: '--volt-image-tab-hover-middle' },
    'tab.hover.right': { variable: '--volt-image-tab-hover-right' },
    'tab.selected.left': { variable: '--volt-image-tab-selected-left' },
    'tab.selected.middle': { variable: '--volt-image-tab-selected-middle' },
    'tab.selected.right': { variable: '--volt-image-tab-selected-right' },
    button: { variable: '--volt-image-button', slice: [3, 3, 3, 3] },
    'button.hover': { variable: '--volt-image-button-hover' },
    'button.pressed': { variable: '--volt-image-button-pressed' },
    'button.disabled': { variable: '--volt-image-button-disabled' },
    'button.black': { variable: '--volt-image-button-black', slice: [3, 3, 3, 3] },
    'button.black.hover': { variable: '--volt-image-button-black-hover' },
    'button.black.pressed': { variable: '--volt-image-button-black-pressed' },
    'button.black.disabled': { variable: '--volt-image-button-black-disabled' },
    'button.shiny': { variable: '--volt-image-button-shiny', slice: [5, 5, 5, 5] },
    'button.shiny.hover': { variable: '--volt-image-button-shiny-hover' },
    'button.shiny.pressed': { variable: '--volt-image-button-shiny-pressed' },
    'button.shiny.disabled': { variable: '--volt-image-button-shiny-disabled' },
    'button.thick': { variable: '--volt-image-button-thick', slice: [5, 5, 5, 5] },
    'button.thick.hover': { variable: '--volt-image-button-thick-hover' },
    'button.thick.pressed': { variable: '--volt-image-button-thick-pressed' },
    'button.thick.disabled': { variable: '--volt-image-button-thick-disabled' },
    'button.green': { variable: '--volt-image-button-green', slice: [5, 5, 5, 5] },
    'button.green.hover': { variable: '--volt-image-button-green-hover' },
    'button.green.pressed': { variable: '--volt-image-button-green-pressed' },
    'button.green.disabled': { variable: '--volt-image-button-green-disabled' },
    'button.red': { variable: '--volt-image-button-red', slice: [5, 5, 5, 5] },
    'button.red.hover': { variable: '--volt-image-button-red-hover' },
    'button.red.pressed': { variable: '--volt-image-button-red-pressed' },
    'button.red.disabled': { variable: '--volt-image-button-red-disabled' },
    field: { variable: '--volt-image-field', slice: [6, 6, 6, 6] },
    checkbox: { variable: '--volt-image-checkbox' },
    'checkbox.checked': { variable: '--volt-image-checkbox-checked' },
    radio: { variable: '--volt-image-radio' },
    'radio.checked': { variable: '--volt-image-radio-checked' },
    'scrollbar.track': { variable: '--volt-image-scrollbar-track' },
    'scrollbar.thumb.top': { variable: '--volt-image-scrollbar-thumb-top' },
    'scrollbar.thumb.middle': { variable: '--volt-image-scrollbar-thumb-middle' },
    'scrollbar.thumb.bottom': { variable: '--volt-image-scrollbar-thumb-bottom' },
    'scrollbar.thumb.middle.hover': { variable: '--volt-image-scrollbar-thumb-middle-hover' },
    'scrollbar.thumb.top.pressed': { variable: '--volt-image-scrollbar-thumb-top-pressed' },
    'scrollbar.thumb.middle.pressed': { variable: '--volt-image-scrollbar-thumb-middle-pressed' },
    'scrollbar.thumb.bottom.pressed': { variable: '--volt-image-scrollbar-thumb-bottom-pressed' },
    'scrollbar.up': { variable: '--volt-image-scrollbar-up' },
    'scrollbar.up.hover': { variable: '--volt-image-scrollbar-up-hover' },
    'scrollbar.up.pressed': { variable: '--volt-image-scrollbar-up-pressed' },
    'scrollbar.down': { variable: '--volt-image-scrollbar-down' },
    'scrollbar.down.hover': { variable: '--volt-image-scrollbar-down-hover' },
    'scrollbar.down.pressed': { variable: '--volt-image-scrollbar-down-pressed' },
    'toolbar.icon.hotel-view': { variable: '--volt-image-toolbar-icon-hotel-view' },
    'toolbar.icon.home': { variable: '--volt-image-toolbar-icon-home' },
    'toolbar.icon.navigator': { variable: '--volt-image-toolbar-icon-navigator' },
    'toolbar.icon.progression': { variable: '--volt-image-toolbar-icon-progression' },
    'toolbar.icon.games': { variable: '--volt-image-toolbar-icon-games' },
    'toolbar.icon.stories': { variable: '--volt-image-toolbar-icon-stories' },
    'toolbar.icon.catalog': { variable: '--volt-image-toolbar-icon-catalog' },
    'toolbar.icon.builders-club': { variable: '--volt-image-toolbar-icon-builders-club' },
    'toolbar.icon.inventory': { variable: '--volt-image-toolbar-icon-inventory' },
    'toolbar.icon.wired': { variable: '--volt-image-toolbar-icon-wired' },
    'toolbar.icon.camera': { variable: '--volt-image-toolbar-icon-camera' },
    'toolbar.icon.friends': { variable: '--volt-image-toolbar-icon-friends' },
    'toolbar.icon.friend-search': { variable: '--volt-image-toolbar-icon-friend-search' },
    'toolbar.icon.messenger': { variable: '--volt-image-toolbar-icon-messenger' },
    'toolbar.icon.messenger.unread': { variable: '--volt-image-toolbar-icon-messenger-unread' },
    'toolbar.icon.messenger.unread.blink': { variable: '--volt-image-toolbar-icon-messenger-unread-blink' },
    'toolbar.icon.mod-tools': { variable: '--volt-image-toolbar-icon-mod-tools' },
    'toolbar.icon.build-height': { variable: '--volt-image-toolbar-icon-build-height' }
} as const satisfies Record<string, ThemeImageDefinition>;

export type ThemeImageName = keyof typeof THEME_IMAGES;

export interface ThemeImage {
    /** The address of the theme file. */
    url: string;
    slice?: ImageSlice;
}

const themeImages = new Map<ThemeImageName, ThemeImage>();

let imagesRevision = 0;
const imageListeners = new Set<() => void>();

const imagesChanged = () => {
    imagesRevision++;
    for (const listener of [...imageListeners]) listener();
};

/** A number that changes with each change of the theme images. `useThemeImagesRevision` is the hook for it. */
export const getThemeImagesRevision = () => imagesRevision;

export const subscribeThemeImages = (listener: () => void) => {
    imageListeners.add(listener);

    return () => {
        imageListeners.delete(listener);
    };
};

let hasThemeLook = false;
const lookListeners = new Set<() => void>();

const setThemeLook = (value: boolean) => {
    if (hasThemeLook === value) return;

    hasThemeLook = value;
    for (const listener of [...lookListeners]) listener();
};

/** True while a theme changes the look with values, images or CSS. Text rasters then keep a transparent background. */
export const isThemeLookActive = () => hasThemeLook;

/** Calls the listener when a theme look starts or ends. `useThemeLookActive` is the hook for it. */
export const subscribeThemeLook = (listener: () => void) => {
    lookListeners.add(listener);

    return () => {
        lookListeners.delete(listener);
    };
};

/** Marks that a theme changes the look. Returns the undo. */
export const markThemeLook = () => {
    setThemeLook(true);

    return () => setThemeLook(false);
};

export const isThemeImageName = (name: string): name is ThemeImageName => Object.hasOwn(THEME_IMAGES, name);

/** The theme file for a named image, or null when Volt draws its own image. For code that draws an image itself, such as a canvas. */
export const getThemeImage = (name: ThemeImageName): ThemeImage | null => themeImages.get(name) ?? null;

/** Records a theme image for code that reads it. Returns the undo. */
export const setThemeImage = (name: ThemeImageName, image: ThemeImage) => {
    themeImages.set(name, image);
    imagesChanged();

    return () => {
        themeImages.delete(name);
        imagesChanged();
    };
};
