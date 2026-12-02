import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import { SnowWarEngineState, SnowWarHookState } from '../../api/snowwar';
import { useSnowWar } from '../../hooks';
import { useGameCenterWindowStore } from '../../state/gameCenterWindowStore';
import { resetStores } from '../../state/resetStores';

/** Work the games window does for others: the `games/` link and opening on a new lobby. It runs also when a theme replaces the games window. */
export const GameCenterJobs: FC<{}> = () =>
{
    const snowWar: SnowWarHookState = useSnowWar();
    const { state, lobby, loading, results, refreshStatus, requestTokenOffers } = snowWar;
    const lobbyVisible = !!lobby && !loading && !results;
    const inGame = state !== SnowWarEngineState.INACTIVE || !!loading || !!results;
    const phaseRef = useRef({ lobbyVisible, inGame });

    // createLobby opens the window on the lobby; gameStarted / gameOver close it. A layout effect, so the window changes before the page is painted.
    useLayoutEffect(() =>
    {
        const phase = phaseRef.current;

        if(phase.lobbyVisible === lobbyVisible && phase.inGame === inGame) return;

        phaseRef.current = { lobbyVisible, inGame };

        if(inGame && !phase.inGame) useGameCenterWindowStore.getState().setIsMainVisible(false);
        else if(lobbyVisible && !phase.lobbyVisible) useGameCenterWindowStore.getState().setIsMainVisible(true);
    }, [ lobbyVisible, inGame ]);

    // toggleVisibility; opening checks the directory and the account's games
    // (Game2CheckGameDirectoryStatus + Game2GetAccountGameStatus) and fetches the token offers.
    const toggleMain = useEffectEvent(() =>
    {
        const { isMainVisible, setIsMainVisible } = useGameCenterWindowStore.getState();

        if(!isMainVisible)
        {
            refreshStatus();
            requestTokenOffers();
        }

        setIsMainVisible(!isMainVisible);
    });

    useEffect(() =>
    {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) =>
            {
                if(url.split('/')[1] === 'toggle') toggleMain();
            },
            eventUrlPrefix: 'games/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useGameCenterWindowStore), []);

    return null;
};
