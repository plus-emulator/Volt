import { IsTouchLayout, useVoltLayout } from '../../../api/touch';
import { resolveWiredTheme, WiredShellStyle, WiredTheme } from '../../../api/wired/WiredStyle';
import { useWiredTools } from '../../../hooks';
import { useThemeLookActive } from '../../../plugins/useThemeLookActive';
import { WiredPaletteLook, wiredPaletteLook } from './WiredPaletteContext';

/** The theme of a Wired frame. Touch, a plugin theme and the prototype boxes keep their own look. */
export const useWiredFrameTheme = (shellStyle: WiredShellStyle): { theme: WiredTheme | null } & WiredPaletteLook => {
    const { accountPreferences } = useWiredTools();
    const isTouch = IsTouchLayout(useVoltLayout());
    const hasThemeLook = useThemeLookActive();
    const theme = accountPreferences && shellStyle === 'illumina' && !isTouch && !hasThemeLook ? resolveWiredTheme(accountPreferences.wiredStyle) : null;

    return { theme, ...wiredPaletteLook(theme?.palette ?? null) };
};
