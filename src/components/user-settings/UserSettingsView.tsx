import { GetSessionDataManager, UserSettingsCameraFollowComposer, UserSettingsKeyboardLayoutComposer, UserSettingsOnlineIndicatorComposer, UserSettingsRoomInvitesComposer } from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import {
    DispatchMainEvent,
    GetConfigurationValue,
    IsTouchLayout,
    localizeWithFallback,
    SendMessageComposer,
    SetWalkStickShown,
    useVoltLayout,
    useWalkStickShown
} from '../../api';
import { HabboDropMenuView } from '../../common/dropmenu/HabboDropMenuView';
import { useUserDataSnapshot, useWiredTools } from '../../hooks';
import { useChatPreferences } from '../../hooks/useChatPreferences';
import { useCinematicCameraControlled } from '../../hooks/rooms/cinematic/useCinematicCamera';
import { pickDarkMode, pickTheme, STANDARD_THEME, useThemeChoice } from '../../plugins/themeChoice';
import { UserSettingsSection, useUserSettingsStore } from '../../state/userSettings';
import { WiredUiSafetyView } from '../wired-ui/views/WiredUiSafetyView';
import { WIRED_UI_WARNING_IGNORED_FLAG } from '../wired-ui/wiredUiStore';
import { AirSettingsVolumeRow } from './AirSettingsVolumeRow';
import { CustomWordFilterSettingsView } from './CustomWordFilterSettingsView';
import { GlassClaritySetting } from './GlassClaritySetting';
import { SettingsWindow } from './SettingsWindow';

type VolumeAction = 'system_volume' | 'furni_volume' | 'trax_volume';

const clampVolume = (value: number) => Math.max(0, Math.min(100, Number(value)));

const DropMenu: FC<{ label: string; left: number; top: number; width: number; value: number; options: string[]; onSelect: (value: number) => void }> = (props) => {
    const { label, left, top, width, value, options, onSelect } = props;

    return (
        <HabboDropMenuView
            className="us-drop"
            label={label}
            style={{ left, top, width }}
            value={value}
            options={options.map((option, index) => ({ value: index, label: option }))}
            onSelect={onSelect}
        />
    );
};

export const UserSettingsView: FC<{}> = () => {
    const open = useUserSettingsStore((state) => state.open);
    const userSettings = useUserSettingsStore((state) => state.settings);
    const onlineIndicatorPreference = useUserSettingsStore((state) => state.onlineIndicatorPreference);
    const keyboardLayout = useUserSettingsStore((state) => state.keyboardLayout);
    const { accountPreferences, updateAccountPreferences } = useWiredTools();
    const { chatPreferences, updateChatPreferences } = useChatPreferences();
    const themeChoice = useThemeChoice();
    const isTouch = IsTouchLayout(useVoltLayout());
    const walkStickShown = useWalkStickShown();
    const { uiFlags } = useUserDataSnapshot();
    const [ confirmingIgnore, setConfirmingIgnore ] = useState(false);

    useEffect(() => {
        if (!open.other) setConfirmingIgnore(false);
    }, [ open.other ]);

    const close = (section: UserSettingsSection) => useUserSettingsStore.getState().setOpen((previous) => ({ ...previous, [section]: false }));

    const processAction = (type: string, value?: boolean | number) => {
        const clone = userSettings.clone();
        clone.flags = GetSessionDataManager().uiFlags;

        switch (type) {
            case 'room_invites':
                clone.roomInvites = value as boolean;
                SendMessageComposer(new UserSettingsRoomInvitesComposer(clone.roomInvites));
                break;
            case 'camera_follow':
                clone.cameraFollow = value as boolean;
                SendMessageComposer(new UserSettingsCameraFollowComposer(clone.cameraFollow));
                break;
            case 'system_volume':
                clone.volumeSystem = clampVolume(value as number);
                break;
            case 'furni_volume':
                clone.volumeFurni = clampVolume(value as number);
                break;
            case 'trax_volume':
                clone.volumeTrax = clampVolume(value as number);
                break;
        }

        useUserSettingsStore.getState().setSettings(clone);
        DispatchMainEvent(clone);
    };

    // v75: dragging a slider and the mute/maximum icons only update the volumes locally (processAction); FMe.dispose then sets
    // all three volumes, and each setter sends the same packet, so closing the sound window sends them even when nothing changed.
    // One equivalent packet is sent here.
    const changeVolume = (type: VolumeAction, value: number) => processAction(type, value);

    const saveOnlineIndicator = (value: number) => {
        useUserSettingsStore.getState().setOnlineIndicatorPreference(value);
        SendMessageComposer(new UserSettingsOnlineIndicatorComposer(value));
    };

    const saveKeyboardLayout = (value: number) => {
        useUserSettingsStore.getState().setKeyboardLayout(value);
        SendMessageComposer(new UserSettingsKeyboardLayoutComposer(value));
    };

    const cinematicControlled = useCinematicCameraControlled();

    if (!userSettings || !chatPreferences) return null;

    const backLabel = localizeWithFallback('widget.memenu.back', localizeWithFallback('generic.back', 'Back'));
    const muteLabel = localizeWithFallback('widget.memenu.settings.volume.mute', 'Mute');
    const maximumLabel = localizeWithFallback('widget.memenu.settings.volume.maximum', 'Maximum volume');
    const showCameraFollow = GetConfigurationValue<boolean>('room.camera.follow_user', false);
    const showWordFilter = GetConfigurationValue<boolean>('user.custom.filter.enabled', false);
    const showWarningSetting = GetConfigurationValue<boolean>('wired.ui.safety.ignore.enabled', true);

    return (
        <>
            {open.audio && (
                <SettingsWindow
                    lineWidth={292}
                    lineX={11}
                    name="audio"
                    title={localizeWithFallback('widget.memenu.settings.title', 'Settings')}
                    titleWidth={126}
                    titleX={94}
                    width={312}
                >
                    <div className="us-at us-text" style={{ left: 83, top: 33, width: 148, height: 17, textAlign: 'center' }}>
                        {localizeWithFallback('widget.memenu.settings.volume', 'Adjust the sound volume')}
                    </div>
                    <AirSettingsVolumeRow
                        id="volumeSystem"
                        label={localizeWithFallback('widget.memenu.settings.volume.ui', 'System')}
                        maximumLabel={maximumLabel}
                        muteLabel={muteLabel}
                        top={49}
                        value={userSettings.volumeSystem}
                        onChange={(value) => changeVolume('system_volume', value)}
                    />
                    <AirSettingsVolumeRow
                        id="volumeFurni"
                        label={localizeWithFallback('widget.memenu.settings.volume.furni', 'Furni')}
                        maximumLabel={maximumLabel}
                        muteLabel={muteLabel}
                        top={77}
                        value={userSettings.volumeFurni}
                        onChange={(value) => changeVolume('furni_volume', value)}
                    />
                    <AirSettingsVolumeRow
                        id="volumeTrax"
                        label={localizeWithFallback('widget.memenu.settings.volume.trax', 'Trax')}
                        maximumLabel={maximumLabel}
                        muteLabel={muteLabel}
                        top={105}
                        value={userSettings.volumeTrax}
                        onChange={(value) => changeVolume('trax_volume', value)}
                    />
                    <button className="us-button us-at" style={{ left: 11, top: 133, width: 60 }} type="button" onClick={() => close('audio')}>
                        {backLabel}
                    </button>
                </SettingsWindow>
            )}
            {open.chat && (
                <SettingsWindow
                    lineWidth={237}
                    lineX={11}
                    name="chat"
                    title={localizeWithFallback('toolbar.chat.settings.title', 'Chat settings')}
                    titleWidth={144}
                    titleX={57}
                    width={257}
                >
                    <div className="us-at us-text us-text--multi" style={{ left: 11, top: 34, width: 237, height: 32 }}>
                        {localizeWithFallback('toolbar.chat.settings.info', 'Choose how chat appears for you')}
                    </div>
                    <div className="us-at us-text" style={{ left: 11, top: 71, width: 237, height: 17 }}>
                        {localizeWithFallback('toolbar.chat.settings.mode', 'Chat mode')}
                    </div>
                    <DropMenu
                        label={localizeWithFallback('toolbar.chat.settings.mode', 'Chat mode')}
                        left={11}
                        options={[
                            localizeWithFallback('navigator.roomsettings.chat.mode.free.flow', 'Free flow'),
                            localizeWithFallback('navigator.roomsettings.chat.mode.line.by.line', 'Line by line')
                        ]}
                        top={92}
                        value={chatPreferences.chatMode}
                        width={237}
                        onSelect={(value) => updateChatPreferences({ ...chatPreferences, chatMode: value })}
                    />
                    <div className="us-at us-text" style={{ left: 11, top: 120, width: 237, height: 17 }}>
                        {localizeWithFallback('toolbar.chat.settings.bubble_width', 'Bubble width')}
                    </div>
                    <DropMenu
                        label={localizeWithFallback('toolbar.chat.settings.bubble_width', 'Bubble width')}
                        left={11}
                        options={[
                            localizeWithFallback('navigator.roomsettings.chat.bubbles.width.wide', 'Wide'),
                            localizeWithFallback('navigator.roomsettings.chat.bubbles.width.normal', 'Normal'),
                            localizeWithFallback('navigator.roomsettings.chat.bubbles.width.thin', 'Thin')
                        ]}
                        top={141}
                        value={chatPreferences.chatBubbleWidth}
                        width={237}
                        onSelect={(value) => updateChatPreferences({ ...chatPreferences, chatBubbleWidth: value })}
                    />
                    <div className="us-at us-text" style={{ left: 11, top: 169, width: 237, height: 17 }}>
                        {localizeWithFallback('toolbar.chat.settings.scroll_speed', 'Scroll speed')}
                    </div>
                    <DropMenu
                        label={localizeWithFallback('toolbar.chat.settings.scroll_speed', 'Scroll speed')}
                        left={11}
                        options={[
                            localizeWithFallback('navigator.roomsettings.chat.speed.fast', 'Fast'),
                            localizeWithFallback('navigator.roomsettings.chat.speed.normal', 'Normal'),
                            localizeWithFallback('navigator.roomsettings.chat.speed.slow', 'Slow')
                        ]}
                        top={190}
                        value={chatPreferences.chatScrollSpeed}
                        width={237}
                        onSelect={(value) => updateChatPreferences({ ...chatPreferences, chatScrollSpeed: value })}
                    />
                    <button className="us-button us-at" style={{ left: 11, top: 230, width: 60 }} type="button" onClick={() => close('chat')}>
                        {backLabel}
                    </button>
                </SettingsWindow>
            )}
            {open.other && (
                <SettingsWindow
                    lineWidth={162}
                    lineX={41}
                    name="other"
                    title={localizeWithFallback('widget.memenu.other.settings.title', 'Other settings')}
                    titleWidth={153}
                    titleX={46}
                    width={242}
                >
                    <div className="us-other-list">
                        <label className="us-check-row">
                            <input
                                checked={userSettings.roomInvites}
                                className="us-check"
                                type="checkbox"
                                onChange={(event) => processAction('room_invites', event.target.checked)}
                            />
                            <span>{localizeWithFallback('memenu.settings.other.ignore.room.invites', 'Ignore Room Invites')}</span>
                        </label>
                        {showCameraFollow && (
                            <label className="us-check-row" style={cinematicControlled ? { opacity: 0.5 } : undefined}>
                                <input
                                    checked={userSettings.cameraFollow}
                                    className="us-check"
                                    disabled={cinematicControlled}
                                    type="checkbox"
                                    onChange={(event) => processAction('camera_follow', event.target.checked)}
                                />
                                <span>{localizeWithFallback('memenu.settings.other.disable.room.camera.follow', "Don't focus on own avatar")}</span>
                            </label>
                        )}
                        {isTouch && (
                            <label className="us-check-row">
                                <input
                                    checked={walkStickShown}
                                    className="us-check"
                                    type="checkbox"
                                    onChange={(event) => SetWalkStickShown(event.target.checked)}
                                />
                                <span>{localizeWithFallback('memenu.settings.other.show.walk.stick', 'Show movement joystick')}</span>
                            </label>
                        )}
                        {showWarningSetting && (
                            <label className="us-check-row">
                                <input
                                    checked={(uiFlags & WIRED_UI_WARNING_IGNORED_FLAG) !== 0}
                                    className="us-check"
                                    type="checkbox"
                                    onChange={(event) => (event.target.checked ? setConfirmingIgnore(true) : GetSessionDataManager().setWiredUIWarningIgnored(false))}
                                />
                                <span>{localizeWithFallback('memenu.settings.other.ignore.wired.ui.warning', 'Skip custom window warnings')}</span>
                            </label>
                        )}
                        {confirmingIgnore && (
                            <WiredUiSafetyView
                                onAcknowledge={() => {
                                    setConfirmingIgnore(false);
                                    GetSessionDataManager().setWiredUIWarningIgnored(true);
                                }}
                                onCancel={() => setConfirmingIgnore(false)}
                            />
                        )}
                        <label className="us-check-row">
                            <input checked={accountPreferences.wiredWhisperDisabled} className="us-check" type="checkbox" onChange={(event) => updateAccountPreferences({ wiredWhisperDisabled: event.target.checked })} />
                            <span>{localizeWithFallback('memenu.settings.wired_whisper_read_disable', 'Disable whispering to Wired')}</span>
                        </label>
                        <div className="us-text us-label">
                            {localizeWithFallback('memenu.settings.other.friend.online.notification.title', 'Show "friend online" notification for:')}
                        </div>
                        <DropMenu
                            label={localizeWithFallback('memenu.settings.other.friend.online.notification.title', 'Show "friend online" notification for:')}
                            left={0}
                            options={[
                                localizeWithFallback('memenu.settings.other.friend.online.notification.0', 'Everyone'),
                                localizeWithFallback('memenu.settings.other.friend.online.notification.1', 'Users in my relationship status'),
                                localizeWithFallback('memenu.settings.other.friend.online.notification.2', 'Nobody')
                            ]}
                            top={0}
                            value={onlineIndicatorPreference}
                            width={222}
                            onSelect={saveOnlineIndicator}
                        />
                        <div className="us-text us-label">{localizeWithFallback('memenu.settings.other.keyboard_layout', 'Keyboard layout:')}</div>
                        <DropMenu
                            label={localizeWithFallback('memenu.settings.other.keyboard_layout', 'Keyboard layout:')}
                            left={0}
                            options={[
                                localizeWithFallback('memenu.settings.other.keyboard_layout.qwerty', 'QWERTY (default)'),
                                localizeWithFallback('memenu.settings.other.keyboard_layout.azerty', 'AZERTY'),
                                localizeWithFallback('memenu.settings.other.keyboard_layout.qwertz', 'QWERTZ')
                            ]}
                            top={0}
                            value={keyboardLayout}
                            width={222}
                            onSelect={saveKeyboardLayout}
                        />
                        {themeChoice.options.length > 0 && (
                            <>
                                <div className="us-text us-label">{localizeWithFallback('volt.theme.title', 'Theme')}</div>
                                <DropMenu
                                    label={localizeWithFallback('volt.theme.title', 'Theme')}
                                    left={0}
                                    options={themeChoice.options.map((option) =>
                                        option.id === STANDARD_THEME ? localizeWithFallback('volt.theme.standard', 'Standard') : option.name
                                    )}
                                    top={0}
                                    value={Math.max(0, themeChoice.options.findIndex((option) => option.id === themeChoice.current))}
                                    width={222}
                                    onSelect={(index) => pickTheme(themeChoice.options[index].id)}
                                />
                                {themeChoice.notice && (
                                    <div className="us-text us-text--multi" data-volt-theme-notice="" style={{ width: 222 }}>
                                        {themeChoice.notice}
                                    </div>
                                )}
                            </>
                        )}
                        {themeChoice.hasDarkMode && (
                            <label className="us-check-row">
                                <input
                                    checked={themeChoice.darkMode}
                                    className="us-check"
                                    role="switch"
                                    type="checkbox"
                                    onChange={(event) => pickDarkMode(event.target.checked)}
                                />
                                <span>{localizeWithFallback('volt.theme.dark', 'Dark mode')}</span>
                            </label>
                        )}
                        {themeChoice.hasGlassClarity && <GlassClaritySetting glass={themeChoice.glass} />}
                    </div>
                    <button className="us-button us-other-back" type="button" onClick={() => close('other')}>
                        {backLabel}
                    </button>
                </SettingsWindow>
            )}
            {open.wordfilter && showWordFilter && <CustomWordFilterSettingsView onClose={() => close('wordfilter')} />}
        </>
    );
};
