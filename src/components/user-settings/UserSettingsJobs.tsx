import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker, UserSettingsEvent, UserSettingsSoundComposer, VoltSettingsEvent } from '@volt/renderer';
import { FC, useEffect, useRef } from 'react';
import { DispatchMainEvent, DispatchUiEvent, SendMessageComposer } from '../../api';
import { useMessageEvent } from '../../hooks';
import { USER_SETTINGS_SECTIONS, useUserSettingsStore } from '../../state/userSettings';
import { resetStores } from '../../state/resetStores';

/** The settings that the hotel sends once at login go to the Renderer (volumes, camera follow, flags), and the settings links open their windows. */
export const UserSettingsJobs: FC<{}> = () => {
    const userSettings = useUserSettingsStore((state) => state.settings);
    const isAudioOpen = useUserSettingsStore((state) => state.open.audio);
    const wasAudioOpenRef = useRef(false);

    useMessageEvent<UserSettingsEvent>(UserSettingsEvent, (event) => {
        const parser = event.getParser();
        const settingsEvent = new VoltSettingsEvent();

        settingsEvent.volumeSystem = parser.volumeSystem;
        settingsEvent.volumeFurni = parser.volumeFurni;
        settingsEvent.volumeTrax = parser.volumeTrax;
        settingsEvent.volumeWired = parser.wiredVolume;
        settingsEvent.oldChat = parser.oldChat;
        settingsEvent.roomInvites = parser.roomInvites;
        settingsEvent.cameraFollow = parser.cameraFollow;
        settingsEvent.flags = parser.flags;
        settingsEvent.chatType = parser.chatType;
        settingsEvent.wiredMenuButton = parser.wiredMenuButton;
        settingsEvent.wiredInspectButton = parser.wiredInspectButton;
        settingsEvent.playTestMode = parser.playTestMode;
        settingsEvent.profileVisible = parser.profileVisible;

        const store = useUserSettingsStore.getState();

        store.setSettings(settingsEvent);
        store.setOnlineIndicatorPreference(parser.onlineIndicatorPreference);
        store.setKeyboardLayout(parser.keyboardLayout);
        DispatchMainEvent(settingsEvent);
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                const section = USER_SETTINGS_SECTIONS.find((value) => value === parts[2]);
                const store = useUserSettingsStore.getState();

                switch (parts[1]) {
                    case 'show':
                        if (section) store.setOpen((previous) => ({ ...previous, [section]: true }));
                        return;
                    case 'hide':
                        if (section) store.setOpen((previous) => ({ ...previous, [section]: false }));
                        else store.closeAll();
                        return;
                    case 'toggle':
                        if (section) store.setOpen((previous) => ({ ...previous, [section]: !previous[section] }));
                        return;
                }
            },
            eventUrlPrefix: 'user-settings/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => {
        if (userSettings) DispatchUiEvent(userSettings);
    }, [userSettings]);

    // Closing the sound window (Back, hide or toggle) is its dispose: send the current volumes once.
    useEffect(() => {
        if (wasAudioOpenRef.current && !isAudioOpen && userSettings) {
            SendMessageComposer(
                new UserSettingsSoundComposer(Math.round(userSettings.volumeSystem), Math.round(userSettings.volumeFurni), Math.round(userSettings.volumeTrax))
            );
        }

        wasAudioOpenRef.current = isAudioOpen;
    }, [isAudioOpen, userSettings]);

    useEffect(() => () => resetStores(useUserSettingsStore), []);

    return null;
};
