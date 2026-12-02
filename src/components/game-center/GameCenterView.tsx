import { useState } from 'react';
import { CreateLinkEvent, GetConfigurationValue, GetGroupInformation, GetSessionDataManager, GetUserProfile } from '../../api';
import { buySnowWarTokens, SnowWarEngineState, SnowWarHookState } from '../../api/snowwar';
import { lazyWindow } from '../../common/lazyWindow';
import { useNotificationActions, useSnowWar } from '../../hooks';
import { useGameCenterWindowStore } from '../../state/gameCenterWindowStore';

const LazySnowWarGamesMainView = lazyWindow(
    () => import('./views/snowwar/SnowWarGamesMainView').then((module) => ({ default: module.SnowWarGamesMainView })),
    'SnowWarGamesMain'
);
const LazySnowWarLeaderboardView = lazyWindow(
    () => import('./views/snowwar/SnowWarLeaderboardView').then((module) => ({ default: module.SnowWarLeaderboardView })),
    'SnowWarLeaderboard'
);

/**
 * Toolbar games entry: AIR opens the SnowStorm `games_main` window (GamesMainViewController)
 * while the player stays in their room; the lobby is shown inside it.
 */
export const GameCenterView = () =>
{
    const snowWar: SnowWarHookState = useSnowWar();
    const { state, account, blockLength, lobby, loading, results, leaderboard, play, leaveLobby, requestLeaderboard, closeLeaderboard } = snowWar;
    const { showConfirm } = useNotificationActions();
    const mainVisible = useGameCenterWindowStore(store => store.isMainVisible);
    const setMainVisible = useGameCenterWindowStore(store => store.setIsMainVisible);
    const [ leaderboardVisible, setLeaderboardVisible ] = useState(false);
    const lobbyVisible = !!lobby && !loading && !results;
    const inGame = state !== SnowWarEngineState.INACTIVE || !!loading || !!results;

    const closeMain = () =>
    {
        // GamesMainViewController.close(true): an open lobby is left.
        if(lobbyVisible) leaveLobby();
        setMainVisible(false);
    };

    const closeLeaderboardWindow = () =>
    {
        setLeaderboardVisible(false);
        closeLeaderboard();
    };

    return (
        <>
            {mainVisible && !inGame && (
                <LazySnowWarGamesMainView
                    blockLength={blockLength}
                    freeGamesLeft={account?.freeGamesLeft ?? -1}
                    hasUnlimitedGames={account?.hasUnlimitedGames ?? false}
                    leaderboardEnabled={GetConfigurationValue<boolean>('games.highscores.enabled', true)}
                    lobby={lobbyVisible ? { players: lobby.players, maxPlayers: lobby.data.maximumPlayers, queuePosition: lobby.queuePosition, countdownDeadline: lobby.countdownDeadline } : null}
                    onBuyTokens={offer => buySnowWarTokens(snowWar, showConfirm, offer)}
                    onCancelLobby={leaveLobby}
                    onChunkError={closeMain}
                    onClose={closeMain}
                    onOpenClubCenter={() => CreateLinkEvent('habboUI/open/hccenter')}
                    onPlay={play}
                    onShowLeaderboard={() => setLeaderboardVisible(true)}
                />
            )}
            {leaderboardVisible && (
                <LazySnowWarLeaderboardView
                    leaderboard={leaderboard}
                    onChunkError={closeLeaderboardWindow}
                    onClose={closeLeaderboardWindow}
                    onOpenGroup={GetGroupInformation}
                    onOpenProfile={GetUserProfile}
                    onRequest={requestLeaderboard}
                    ownUserId={GetSessionDataManager().userId}
                />
            )}
        </>
    );
};
