import { FC } from 'react';
import { WidgetErrorBoundary } from '../../common';
import { useNavigatorUiState, useNavigatorUiStore } from '../../hooks';
import { NavigatorDoorStateView } from './views/NavigatorDoorStateView';
import { NavigatorRoomCreatorView } from './views/NavigatorRoomCreatorView';
import { NavigatorRoomInfoView } from './views/NavigatorRoomInfoView';
import { NavigatorRoomLinkView } from './views/NavigatorRoomLinkView';
import { NavigatorRoomSettingsView } from './views/room-settings/NavigatorRoomSettingsView';
import { NavigatorRoomInfoPopupView } from './views/search/NavigatorRoomInfoPopupView';

/** The windows that open from the navigator and from other places: room creator, door bell, room info, link and settings. */
export const NavigatorWindowsView: FC<{}> = () => {
    const { isRoomInfoOpen, isRoomLinkOpen } = useNavigatorUiState();

    return (
        <>
            <WidgetErrorBoundary name="NavigatorRoomCreator">
                <NavigatorRoomCreatorView />
            </WidgetErrorBoundary>
            <NavigatorRoomInfoPopupView />
            <WidgetErrorBoundary name="NavigatorDoorState">
                <NavigatorDoorStateView />
            </WidgetErrorBoundary>
            {isRoomInfoOpen && (
                <WidgetErrorBoundary name="NavigatorRoomInfo">
                    <NavigatorRoomInfoView onCloseClick={() => useNavigatorUiStore.getState().setRoomInfoOpen(false)} />
                </WidgetErrorBoundary>
            )}
            {isRoomLinkOpen && (
                <WidgetErrorBoundary name="NavigatorRoomLink">
                    <NavigatorRoomLinkView onCloseClick={() => useNavigatorUiStore.getState().setRoomLinkOpen(false)} />
                </WidgetErrorBoundary>
            )}
            <WidgetErrorBoundary name="NavigatorRoomSettings">
                <NavigatorRoomSettingsView />
            </WidgetErrorBoundary>
        </>
    );
};
