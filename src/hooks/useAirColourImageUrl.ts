import { useEffect, useState, useSyncExternalStore } from 'react';
import { getAirColourImageUrl, WIDE_GAMUT_SCREEN } from '../api/utils/AirScreenColours';

const subscribe = (onChange: () => void) => {
    const screen = window.matchMedia?.(WIDE_GAMUT_SCREEN);

    screen?.addEventListener('change', onChange);

    return () => screen?.removeEventListener('change', onChange);
};

const isWideGamutScreen = () => !!window.matchMedia?.(WIDE_GAMUT_SCREEN).matches;

/** The URL that shows the image in AIR's colours. On a wide-gamut screen it is undefined until the relabelled copy is ready. */
export const useAirColourImageUrl = (url: string): string | undefined => {
    const wideGamut = useSyncExternalStore(subscribe, isWideGamutScreen);
    const [relabelled, setRelabelled] = useState<{ url: string; result: string }>(null);

    useEffect(() => {
        if (!wideGamut) return;

        let active = true;

        getAirColourImageUrl(url).then((result) => active && setRelabelled({ url, result }));

        return () => {
            active = false;
        };
    }, [url, wideGamut]);

    if (!wideGamut) return url;

    return relabelled?.url === url ? relabelled.result : undefined;
};
