import {
    AvatarExpressionEnum,
    CreateLinkEvent,
    GetEventDispatcher,
    GetRoomEngine,
    GetSessionDataManager,
    GetTicker,
    HabboClubLevelEnum,
    RoomControllerLevel,
    RoomRotatingEffect,
    RoomSettingsComposer,
    RoomShakingEffect,
    RoomZoomEvent,
    TextureUtils,
    TriggerHabbiconComposer
} from '@volt/renderer';
import { useCallback } from 'react';
import { HasPermission, Permission } from '../../../api/permissions';
import { CanOpenUserChooser, ChatMessageTypeEnum, GetClubMemberLevel, GetConfigurationValue, LocalizeText, SendMessageComposer } from '../../../api';
import { beforeChatSend, runPluginCommand } from '../../../plugins/pluginExtensions';
import { PLUGIN_STATUS_LINK } from '../../../plugins/pluginParts';
import { useNotification } from '../../notification';
import { useWiredToolsActions } from '../../wired-tools/useWiredToolsActions';
import { useRoom } from '../useRoom';

/**
 * Pure imperative dispatch for the chat-input widget. Exposes
 * `sendChat(text, chatType, recipientName?, styleId?)` which:
 *
 *  1. Intercepts in-room slash commands (`:shake`, `:rotate`, `:zoom`,
 *     `:screenshot`, `:pickall`, ...) and turns them into the matching
 *     renderer/composer call — these never reach the server as chat
 *     payload.
 *  2. Falls back to the regular default/shout/whisper composer path.
 *
 * No state lives in this hook — the typing/flood/idle state belongs
 * to useChatInputState.
 */
export const useChatInputActions = () => {
    const { showVoltAlert = null, showConfirm = null } = useNotification();
    const { roomSession = null } = useRoom();
    const { togglePlayTestMode } = useWiredToolsActions();

    const sendChat = useCallback(
        (text: string, chatType: number, recipientName: string = '', styleId: number = 0) => {
            if (text === '') return null;

            const parts = text.split(' ');

            if (parts.length > 0) {
                const firstPart = parts[0];
                let secondPart = '';

                if (parts.length > 1) secondPart = parts[1];

                if (firstPart.charAt(0) === ':' && secondPart === 'x') {
                    const selectedAvatarId = GetRoomEngine().selectedAvatarId;

                    if (selectedAvatarId > -1) {
                        const userData = roomSession?.userDataManager?.getUserDataByIndex(selectedAvatarId);

                        if (userData) {
                            secondPart = userData.name;
                            text = text.replace(' x', ' ' + userData.name);
                        }
                    }
                }

                switch (firstPart.toLowerCase()) {
                    case ':shake':
                        RoomShakingEffect.init(2500, 5000);
                        RoomShakingEffect.turnVisualizationOn();

                        return null;

                    case ':rotate':
                        RoomRotatingEffect.init(2500, 5000);
                        RoomRotatingEffect.turnVisualizationOn();

                        return null;
                    case ':d':
                    case ';d':
                        if (GetClubMemberLevel() === HabboClubLevelEnum.VIP) {
                            roomSession?.sendExpressionMessage(AvatarExpressionEnum.LAUGH.ordinal);
                        }

                        break;
                    case 'o/':
                    case '_o/':
                        roomSession?.sendExpressionMessage(AvatarExpressionEnum.WAVE.ordinal);

                        return null;
                    case ':kiss':
                        if (GetClubMemberLevel() === HabboClubLevelEnum.VIP) {
                            roomSession?.sendExpressionMessage(AvatarExpressionEnum.BLOW.ordinal);

                            return null;
                        }

                        break;
                    case ':67':
                        if (GetConfigurationValue('avatar.expression.67.enabled', true) && (GetClubMemberLevel() === HabboClubLevelEnum.VIP)) {
                            roomSession?.sendExpressionMessage(AvatarExpressionEnum.EXPRESSION_67.ordinal);

                            return null;
                        }

                        break;
                    case ':jump':
                        if (GetClubMemberLevel() === HabboClubLevelEnum.VIP) {
                            roomSession?.sendExpressionMessage(AvatarExpressionEnum.JUMP.ordinal);

                            return null;
                        }

                        break;
                    case ':idle':
                        roomSession?.sendExpressionMessage(AvatarExpressionEnum.IDLE.ordinal);

                        return null;
                    case '_b':
                        roomSession?.sendExpressionMessage(AvatarExpressionEnum.RESPECT.ordinal);

                        return null;
                    case ':sign':
                        roomSession?.sendSignMessage(parseInt(secondPart));

                        return null;
                    case ':habbicon': {
                        const habbiconId = parseInt(secondPart);

                        if(Number.isFinite(habbiconId) && habbiconId > 0) SendMessageComposer(new TriggerHabbiconComposer(habbiconId));

                        return null;
                    }
                    case ':iddqd':
                    case ':flip':
                        if (roomSession) GetEventDispatcher().dispatchEvent(new RoomZoomEvent(roomSession.roomId, -1, true));

                        return null;
                    case ':zoom': {
                        const zoomLevel = parseInt(secondPart);

                        if (roomSession && Number.isFinite(zoomLevel)) GetEventDispatcher().dispatchEvent(new RoomZoomEvent(roomSession.roomId, zoomLevel));

                        return null;
                    }
                    case ':screenshot':
                        if (!roomSession) return null;

                        {
                            const texture = GetRoomEngine().createTextureFromRoom(roomSession.roomId, 1);

                            (async () => {
                                try {
                                    const imageUrl = await TextureUtils.generateImageUrl(texture);
                                    texture?.destroy?.(true);
                                    if (!imageUrl) return;

                                    const link = document.createElement('a');
                                    link.href = imageUrl;
                                    link.download = `room_${roomSession.roomId}_${Date.now()}.png`;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                } catch (e) {
                                    console.warn('[Screenshot] Failed:', e);
                                }
                            })();
                        }
                        return null;
                    case ':pickall':
                        if (roomSession?.isRoomOwner || HasPermission(Permission.RoomOwnerAny)) {
                            showConfirm(
                                LocalizeText('room.confirm.pick_all'),
                                () => {
                                    GetSessionDataManager().sendSpecialCommandMessage(':pickall');
                                },
                                null,
                                null,
                                null,
                                LocalizeText('generic.alert.title')
                            );
                        }

                        return null;
                    // AIR ChatInputWidgetHandler.as:325 and SessionDataManager.pickAllBuilderFurniture (WIN63-202610151745-318700621).
                    case ':pickallbc':
                        if (roomSession?.isRoomOwner || HasPermission(Permission.RoomOwnerAny) || (roomSession?.controllerLevel ?? 0) >= RoomControllerLevel.GUEST) {
                            showConfirm(
                                LocalizeText('room.confirm.pick_all_bc'),
                                () => {
                                    GetSessionDataManager().sendSpecialCommandMessage(':pickallbc');
                                },
                                null,
                                null,
                                null,
                                LocalizeText('generic.alert.title')
                            );
                        }

                        return null;
                    case ':ejectall':
                        if (
                            roomSession?.isRoomOwner ||
                            HasPermission(Permission.RoomOwnerAny) ||
                            (roomSession?.controllerLevel ?? 0) >= RoomControllerLevel.GUEST
                        ) {
                            showConfirm(
                                LocalizeText('room.confirm.eject_all'),
                                () => {
                                    GetSessionDataManager().sendSpecialCommandMessage(':ejectall');
                                },
                                null,
                                null,
                                null,
                                LocalizeText('generic.alert.title')
                            );
                        }
                        return null;
                    case ':furni':
                        CreateLinkEvent('furni-chooser/');
                        return null;
                    case ':chooser':
                        if (CanOpenUserChooser(roomSession)) CreateLinkEvent('user-chooser/');

                        return null;
                    case ':floor':
                    case ':bcfloor':
                        if ((roomSession?.controllerLevel ?? 0) >= RoomControllerLevel.ROOM_OWNER) CreateLinkEvent('floor-editor/show');

                        return null;
                    // AIR ChatInputWidgetHandler.as:490-501 (WIN63-202610131318-860371703).
                    case ':wf':
                    case ':wired':
                        CreateLinkEvent('wiredmenu/open');
                        return null;
                    case ':var':
                    case ':variables':
                        CreateLinkEvent('wiredmenu/open/variable_overview');
                        return null;
                    case ':inspect':
                    case ':inspection':
                        CreateLinkEvent('wiredmenu/open/inspection');
                        return null;
                    case ':playtest':
                        togglePlayTestMode();
                        return null;
                    case ':fps':
                        GetTicker().maxFPS = Math.min(10000, Math.max(5, Number(secondPart) | 0));

                        return null;
                    case ':togglefps': {
                        if (GetTicker().maxFPS > 0) GetTicker().maxFPS = 0;
                        else GetTicker().maxFPS = GetConfigurationValue<number>('system.fps.max', 60);

                        return null;
                    }
                    case ':client':
                    case ':volt':
                    case ':nitro':
                    case ':billsonnn':
                        showVoltAlert();
                        return null;
                    case ':clientplugins':
                        if (!HasPermission(Permission.ModerationTool)) break;

                        CreateLinkEvent(PLUGIN_STATUS_LINK);
                        return null;
                    case ':settings':
                        if (roomSession && (roomSession.isRoomOwner || HasPermission(Permission.RoomOwnerAny))) {
                            SendMessageComposer(new RoomSettingsComposer(roomSession.roomId));
                        }

                        return null;
                }
            }

            if (runPluginCommand(text)) return null;

            if (!roomSession) return null;

            const preserveTrailingSpaces = (message: string) => {
                if (message.startsWith(':')) return message;

                return message.replace(/ +$/g, (match) => ' '.repeat(match.length));
            };

            const dispatchChatMessage = (message: string) => {
                const preservedMessage = preserveTrailingSpaces(message);

                switch (chatType) {
                    case ChatMessageTypeEnum.CHAT_DEFAULT:
                        roomSession.sendChatMessage(preservedMessage, styleId);
                        return;
                    case ChatMessageTypeEnum.CHAT_SHOUT:
                        roomSession.sendShoutMessage(preservedMessage, styleId);
                        return;
                    case ChatMessageTypeEnum.CHAT_WHISPER:
                        roomSession.sendWhisperMessage(recipientName, preservedMessage, styleId);
                        return;
                }
            };

            beforeChatSend(text, chatType, recipientName, dispatchChatMessage);

            return null;
        },
        [roomSession, showConfirm, showVoltAlert, togglePlayTestMode]
    );

    return { sendChat };
};
