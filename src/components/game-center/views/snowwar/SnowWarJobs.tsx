import { FC, useEffect } from 'react';
import { SnowWarEngineState } from '../../../../api/snowwar';
import { useSnowWar } from '../../../../hooks';

/** Hides the hotel interface with the body class `snowwar-desktop-hidden` while a game loads, runs or shows its results. It runs also when a theme replaces the game view. */
export const SnowWarJobs: FC<{}> = () =>
{
    const { state, loading, results } = useSnowWar();
    const desktopHidden = !!loading || !!results || state !== SnowWarEngineState.INACTIVE;

    useEffect(() =>
    {
        if(!desktopHidden) return;

        document.body.classList.add('snowwar-desktop-hidden');

        return () => document.body.classList.remove('snowwar-desktop-hidden');
    }, [ desktopHidden ]);

    return null;
};
