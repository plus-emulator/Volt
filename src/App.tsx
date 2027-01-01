import {
    GetCommunication,
    GetConfiguration,
    GetRoomEngine,
    GetStage,
    GetTexturePool,
    GetTicker,
    HabboWebTools,
    LegacyExternalInterface,
    UserInfoEvent,
    VoltEventType,
    VoltLogger
} from '@volt/renderer';
import { FC, useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import { HOTEL_SESSION_CHANNEL } from './api/user/LogOut';
import { GetAppViewportSize } from './api/utils/AppViewportSize';
import { REMEMBERED_KEYS_STORAGE_KEY } from './api/wired/variablesExplorer';
import { startHotelRuntime } from './boot/HotelRuntime';
import { startStageRedraw } from './boot/StageRedraw';
import { Base } from './common';
import { LoadingView } from './components/loading/LoadingView';
import { MainView } from './components/MainView';
import { ReconnectView } from './components/reconnect/ReconnectView';
import { clearRoomToolsHistory } from './components/room/widgets/room-tools/roomToolsHistoryStore';
import { getHotelTextsRevision, subscribeHotelTexts } from './plugins/hotelTexts';
import { themeReady } from './plugins/startTheme';
import {
    ClearAccountLocalStorage,
    ClearStoredChatHistory,
    getConnectionFailureAction,
    getDisconnectReasonKey,
    RemoveAccountLocalStorage,
    shouldClearLoginAfterDisconnect,
    useConnectionState,
    useDevicePixelRatio,
    useMessageEvent,
    useVoltEvent
} from './hooks';
import { listenForWiredLabels } from './hooks/rooms/widgets/useWiredLabelsState';
import { listenForWiredUi } from './components/wired-ui/wiredUiStore';
import { clearBuildersClubStatus, listenForBuildersClubStatus } from './state/buildersClubStore';
import { clearPerkAllowances, listenForPerkAllowances } from './state/perkAllowancesStore';
import { SharedHookRegistry } from './state/useSharedHook';

const syncViewportCssVars = () => {
    document.documentElement.style.setProperty('--volt-app-height', `${GetAppViewportSize().height}px`);
};

// bootstrap.ts starts the socket itself when the page was opened with a hand-off ticket.
const takeEarlyCommunicationInit = (): Promise<void> | null => {
    const early = (window as any).__voltEarlyCommunicationInit as Promise<void> | undefined;

    delete (window as any).__voltEarlyCommunicationInit;

    return early ?? null;
};

const clearAccountStorage = () => {
    ClearStoredChatHistory();
    ClearAccountLocalStorage([REMEMBERED_KEYS_STORAGE_KEY]);
};

export const App: FC<{}> = (props) => {
    // Every part reads its hotel texts while it draws, so drawing from the root shows the new ones.
    // This needs parts that the React compiler does not cache.
    useSyncExternalStore(subscribeHotelTexts, getHotelTextsRevision);

    const connectionState = useConnectionState();
    const devicePixelRatio = useDevicePixelRatio();
    const [isReady, setIsReady] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [loadingProgress, setLoadingProgress] = useState(0);
    const bumpProgress = useCallback((value: number) => {
        setLoadingProgress((prev) => (value > prev ? value : prev));
    }, []);
    const communicationInitRef = useRef<Promise<void> | null>(null);
    const bootstrapDoneRef = useRef(false);
    const prepareStartedRef = useRef(false);
    const tickersStartedRef = useRef(false);
    const heartbeatIntervalRef = useRef<number>(null);
    const previousConnectionPhaseRef = useRef(connectionState.phase);
    const externalDisconnectNotifiedRef = useRef(false);

    const clearStoredCredentials = useCallback(() => {
        clearAccountStorage();
        clearPerkAllowances();
        clearBuildersClubStatus();
        clearRoomToolsHistory();
        try {
            delete (window as any).VoltConfig?.['sso.ticket'];
        } catch {}
        try {
            GetConfiguration().setValue('sso.ticket', '');
        } catch {}
        try {
            const url = new URL(window.location.href);

            if (url.searchParams.has('sso')) {
                url.searchParams.delete('sso');
                window.history.replaceState({}, '', url.toString());
            }
        } catch {}
    }, []);

    const showSessionExpired = useCallback(() => {
        console.warn('[App] showSessionExpired — diagnostic shown (mid-game close)');
        clearStoredCredentials();

        if (!externalDisconnectNotifiedRef.current)
        {
            externalDisconnectNotifiedRef.current = true;
            HabboWebTools.send(0, 'session_expired');
        }

        setErrorMessage('Your game session could not be resumed.\nReconnect through the hotel website.');
        setIsReady(false);
    }, [clearStoredCredentials]);

    useEffect(() => {
        const previousPhase = previousConnectionPhaseRef.current;
        const currentPhase = connectionState.phase;
        previousConnectionPhaseRef.current = currentPhase;

        const action = getConnectionFailureAction(previousPhase, currentPhase, isReady, connectionState.disconnectReason);

        if (action === 'kicked') {
            // ReconnectView shows the reason over the hotel; only a ban forgets the stored login.
            if (shouldClearLoginAfterDisconnect(connectionState.disconnectReason)) clearStoredCredentials();
            else if (getDisconnectReasonKey(connectionState.disconnectReason) === 'logged_out') clearAccountStorage();
        } else if (action === 'login' || action === 'expired') {
            showSessionExpired();
        }
    }, [connectionState.phase, connectionState.disconnectReason, clearStoredCredentials, isReady, showSessionExpired]);

    useEffect(() => {
        if (typeof BroadcastChannel === 'undefined') return;

        // The hotel website posts this when the account logs out in any tab.
        const channel = new BroadcastChannel(HOTEL_SESSION_CHANNEL);

        channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
            if (event.data?.type === 'logged-out') clearAccountStorage();
        };

        return () => channel.close();
    }, []);

    // The connect window removes other accounts' explorer keys only when it opens, so remove them at every login too.
    useMessageEvent<UserInfoEvent>(UserInfoEvent, (event) => RemoveAccountLocalStorage([REMEMBERED_KEYS_STORAGE_KEY], event.getParser().userInfo.userId));

    useEffect(() => {
        syncViewportCssVars();

        const handleViewportResize = () => syncViewportCssVars();
        const viewport = window.visualViewport;

        window.addEventListener('resize', handleViewportResize);
        viewport?.addEventListener('resize', handleViewportResize);
        viewport?.addEventListener('scroll', handleViewportResize);

        return () => {
            window.removeEventListener('resize', handleViewportResize);
            viewport?.removeEventListener('resize', handleViewportResize);
            viewport?.removeEventListener('scroll', handleViewportResize);
        };
    }, []);

    const onSessionExpired = useEffectEvent(() => showSessionExpired());

    useEffect(() => {
        const prepare = async (width: number, height: number) => {
            console.warn('[App] prepare() start', {
                hasVoltConfig: !!window.VoltConfig,
                ssoTicketInConfig: !!window.VoltConfig?.['sso.ticket']
            });

            setLoadingProgress(0);
            bumpProgress(5);

            try {
                if (!window.VoltConfig) throw new Error('VoltConfig is not defined!');

                const ssoTicket = window.VoltConfig['sso.ticket'];

                if (typeof ssoTicket !== 'string' || !ssoTicket) {
                    onSessionExpired();
                    return;
                }

                GetConfiguration().setValue('sso.ticket', ssoTicket);
                bumpProgress(10);

                // Connect and log in while the gamedata loads, as the official client does. The
                // connection holds incoming messages until MainView calls ready(), so the managers
                // below still register their handlers first.
                if (!communicationInitRef.current) {
                    listenForPerkAllowances();
                    listenForBuildersClubStatus();
                    listenForWiredLabels();
                    listenForWiredUi();
                    communicationInitRef.current = takeEarlyCommunicationInit() ?? GetCommunication().init();
                    communicationInitRef.current.catch(() => {});
                }

                const [renderer] = await Promise.all([
                    startHotelRuntime(width, height, bumpProgress),
                    communicationInitRef.current,
                    themeReady
                ]);
                bumpProgress(98);

                if (!bootstrapDoneRef.current) {
                    bootstrapDoneRef.current = true;
                    if (LegacyExternalInterface.available) LegacyExternalInterface.call('legacyTrack', 'authentication', 'authok', []);
                    HabboWebTools.sendHeartBeat();
                }

                if (heartbeatIntervalRef.current !== null) window.clearInterval(heartbeatIntervalRef.current);
                heartbeatIntervalRef.current = window.setInterval(() => HabboWebTools.sendHeartBeat(), 10000);

                if (!tickersStartedRef.current) {
                    tickersStartedRef.current = true;
                    GetTicker().add((ticker) => GetRoomEngine().update(ticker));
                    startStageRedraw(GetTicker(), renderer, GetStage());
                    GetTicker().add((ticker) => GetTexturePool().run());
                }

                bumpProgress(100);
                setIsReady(true);
            } catch (err) {
                VoltLogger.error('[App] Initialization failed', err);
                onSessionExpired();
            }
        };

        if (prepareStartedRef.current) return;
        prepareStartedRef.current = true;

        const { width, height } = GetAppViewportSize();

        prepare(width, height);

        return () => {
            if (heartbeatIntervalRef.current !== null) window.clearInterval(heartbeatIntervalRef.current);
        };
    }, [bumpProgress]);

    return (
        <Base fit overflow="hidden" className={`volt-app-root ${!(devicePixelRatio % 1) ? 'image-rendering-pixelated' : ''}`}>
            {!isReady && (
                <LoadingView
                    isError={errorMessage.length > 0}
                    message={errorMessage}
                    progress={loadingProgress}
                    backToHotelUrl={errorMessage.length > 0 ? `${window.location.origin}/` : undefined}
                />
            )}
            {isReady && (
                <SharedHookRegistry fallback={<LoadingView progress={100} />}>
                    <MainView />
                    <ReconnectView />
                </SharedHookRegistry>
            )}
            <Base id="draggable-windows-container" />
        </Base>
    );
};
