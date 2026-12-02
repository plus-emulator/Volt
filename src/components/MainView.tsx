import {
    AddLinkEventTracker,
    GetCommunication,
    GetRoomSessionManager,
    HabboWebTools,
    ILinkEventTracker,
    RemoveLinkEventTracker,
    RoomSessionEvent
} from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import { NativeTextHaloFilter } from '../common';
import { useVoltEventReducer } from '../hooks';
import { PluginWindowsView } from '../plugins/PluginViews';
import { InterfaceJobs } from '../shell/interfaceJobs';
import { InterfacePart } from '../shell/interfaceParts';
import { usePartDrawsPlace } from '../shell/namedPlaces';
import { ToolbarChatFrame } from './toolbar/ToolbarView';

/** Volt draws the chat field at its standard place while the toolbar of a theme has no place for it. */
const StandardChatPlace: FC<{}> = () => (usePartDrawsPlace('toolbar.chat-field') ? null : <ToolbarChatFrame standard={true} />);

/** The shell: what always runs, whatever root and parts the theme draws. The loading, error and lost-connection screens and the window layer are outside it, in `App`. */
export const MainView: FC<{}> = (props) =>
{
    const [isReady, setIsReady] = useState(false);
    const [localizationVersion, setLocalizationVersion] = useState(0);

    const { landingViewVisible } = useVoltEventReducer<{ sessionId: number | null; landingViewVisible: boolean }, RoomSessionEvent>(
        [RoomSessionEvent.CREATED, RoomSessionEvent.ENDED],
        (state, event) =>
        {
            if (event.type === RoomSessionEvent.CREATED)
            {
                return { sessionId: event.session.roomId, landingViewVisible: false };
            }

            if (state.sessionId !== null && event.session.roomId !== state.sessionId)
            {
                return state;
            }

            return { sessionId: null, landingViewVisible: event.openLandingView };
        },
        { sessionId: null, landingViewVisible: true }
    );

    useEffect(() =>
    {
        setIsReady(true);

        GetRoomSessionManager().tryRestoreSession();

        GetCommunication().connection.ready();
        performance.mark('volt:hotel-ready');
    }, []);

    useEffect(() =>
    {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) =>
            {
                const parts = url.split('/');

                if (parts.length < 2) return;

                switch (parts[1])
                {
                    case 'open':
                        if (parts.length > 2)
                        {
                            switch (parts[2])
                            {
                                case 'credits':
                                    //HabboWebTools.openWebPageAndMinimizeClient(this._windowManager.getProperty(ExternalVariables.WEB_SHOP_RELATIVE_URL));
                                    break;
                                default: {
                                    const name = parts[2];
                                    HabboWebTools.openHabblet(name);
                                }
                            }
                        }
                        return;
                }
            },
            eventUrlPrefix: 'habblet/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() =>
    {
        const refreshLocalization = () => setLocalizationVersion((value) => value + 1);

        window.addEventListener('volt-localization-updated', refreshLocalization);

        return () => window.removeEventListener('volt-localization-updated', refreshLocalization);
    }, []);

    return (
        <>
            <div className="hidden" data-localization-version={localizationVersion} />
            <NativeTextHaloFilter />
            <InterfaceJobs />
            <InterfacePart id="core.root" isInRoom={!landingViewVisible} />
            {!landingViewVisible && <StandardChatPlace />}
            <PluginWindowsView />
        </>
    );
};
