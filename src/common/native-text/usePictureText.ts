import { IsTouchLayout, useVoltLayout } from '../../api/touch';
import { useThemeLookActive } from '../../plugins/useThemeLookActive';

/** True when a part draws its text as a picture, like Habbo. Touch screens and themes keep live text, so their own fonts and colours apply. */
export const usePictureText = () => {
    const isTouch = IsTouchLayout(useVoltLayout());
    const hasThemeLook = useThemeLookActive();

    return !isTouch && !hasThemeLook;
};
