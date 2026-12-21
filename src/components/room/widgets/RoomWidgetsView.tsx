import { RoomEngineObjectEvent, RoomEngineRoomAdEvent, RoomEngineTriggerWidgetEvent, RoomEngineUseProductEvent, RoomId } from '@volt/renderer';
import { FC } from 'react';
import { DispatchUiEvent, RoomWidgetUpdateRoomObjectEvent } from '../../../api';
import { WidgetErrorBoundary } from '../../../common';
import { usePollSubscriptions, useRoom, useVoltEvent } from '../../../hooks';
import { AvatarInfoWidgetView } from './avatar-info/AvatarInfoWidgetView';
import { BuildHeightWidgetView } from './BuildHeightWidgetView';
import { CinematicCameraView } from './cinematic/CinematicCameraView';
import { ChatWidgetView } from './chat/ChatWidgetView';
import { ChatInputView } from './chat-input/ChatInputView';
import { FurniChooserWidgetView } from './choosers/FurniChooserWidgetView';
import { UserChooserWidgetView } from './choosers/UserChooserWidgetView';
import { DoorbellWidgetView } from './doorbell/DoorbellWidgetView';
import { FriendRequestWidgetView } from './friend-request/FriendRequestWidgetView';
import { FurnitureWidgetsView } from './furniture/FurnitureWidgetsView';
import { FurnitureLabelSettingsView } from './furniture-label/FurnitureLabelSettingsView';
import { FurnitureLabelWidgetView } from './furniture-label/FurnitureLabelWidgetView';
import { PetPackageWidgetView } from './pet-package/PetPackageWidgetView';
import { PollWidgetView } from './poll/PollWidgetView';
import { RoomKeybindView } from './RoomKeybindView';
import { RoomFilterWordsWidgetView } from './room-filter-words/RoomFilterWordsWidgetView';
import { RoomThumbnailWidgetView } from './room-thumbnail/RoomThumbnailWidgetView';
import { RoomToolsWidgetView } from './room-tools/RoomToolsWidgetView';
import { TouchPlacementView } from './touch-placement/TouchPlacementView';
import { VariableLeaderboardOverlayView } from './variable-leaderboard/VariableLeaderboardOverlayView';
import { WalkStickView } from './walk-stick/WalkStickView';
import { WiredLinkWidgetView } from './wired-link/WiredLinkWidgetView';
import { WordQuizWidgetView } from './word-quiz/WordQuizWidgetView';
import { WiredUiView } from '../../wired-ui/WiredUiView';
import { PluginAvatarPartsView, PluginScreenPartsView } from '../../../plugins/PluginSlots';

export const RoomWidgetsView: FC<{}> = (props) => {
    const { roomSession = null } = useRoom();

    usePollSubscriptions();
    useVoltEvent<RoomEngineObjectEvent>(
        [
            RoomEngineTriggerWidgetEvent.REQUEST_TEASER,
            RoomEngineTriggerWidgetEvent.REQUEST_CLOTHING_CHANGE,
            RoomEngineTriggerWidgetEvent.REQUEST_PLAYLIST_EDITOR,
            RoomEngineTriggerWidgetEvent.OPEN_WIDGET,
            RoomEngineTriggerWidgetEvent.CLOSE_WIDGET,
            RoomEngineRoomAdEvent.FURNI_CLICK,
            RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK,
            RoomEngineRoomAdEvent.TOOLTIP_SHOW,
            RoomEngineRoomAdEvent.TOOLTIP_HIDE
        ],
        (event) => {
            if (!roomSession) return;

            const objectId = event.objectId;
            const category = event.category;

            let updateEvent: RoomWidgetUpdateRoomObjectEvent = null;

            switch (event.type) {
                case RoomEngineTriggerWidgetEvent.REQUEST_TEASER:
                    //widgetHandler.processWidgetMessage(new RoomWidgetFurniToWidgetMessage(RoomWidgetFurniToWidgetMessage.REQUEST_TEASER, objectId, category, event.roomId));
                    break;
                case RoomEngineTriggerWidgetEvent.REQUEST_PLACEHOLDER:
                    //widgetHandler.processWidgetMessage(new RoomWidgetFurniToWidgetMessage(RoomWidgetFurniToWidgetMessage.REQUEST_PLACEHOLDER, objectId, category, event.roomId));
                    break;
                case RoomEngineTriggerWidgetEvent.REQUEST_CLOTHING_CHANGE:
                    //widgetHandler.processWidgetMessage(new RoomWidgetFurniToWidgetMessage(RoomWidgetFurniToWidgetMessage.REQUEST_CLOTHING_CHANGE, objectId, category, event.roomId));
                    break;
                case RoomEngineTriggerWidgetEvent.REQUEST_PLAYLIST_EDITOR:
                    //widgetHandler.processWidgetMessage(new RoomWidgetFurniToWidgetMessage(RoomWidgetFurniToWidgetMessage.REQUEST_PLAYLIST_EDITOR, objectId, category, event.roomId));
                    break;
                case RoomEngineTriggerWidgetEvent.OPEN_WIDGET:
                case RoomEngineTriggerWidgetEvent.CLOSE_WIDGET:
                case RoomEngineUseProductEvent.USE_PRODUCT_FROM_ROOM:
                    //widgetHandler.processEvent(event);
                    break;
                case RoomEngineRoomAdEvent.FURNI_CLICK:
                case RoomEngineRoomAdEvent.FURNI_DOUBLE_CLICK:
                    //handleRoomAdClick(event);
                    break;
                case RoomEngineRoomAdEvent.TOOLTIP_SHOW:
                case RoomEngineRoomAdEvent.TOOLTIP_HIDE:
                    //handleRoomAdTooltip(event);
                    break;
            }

            if (!updateEvent) return;

            let dispatchEvent = true;

            if (RoomId.isRoomPreviewerId(updateEvent.roomId)) return;

            if (updateEvent instanceof RoomWidgetUpdateRoomObjectEvent) dispatchEvent = !RoomId.isRoomPreviewerId(updateEvent.roomId);

            if (dispatchEvent) DispatchUiEvent(updateEvent);
        }
    );

    return (
        <WidgetErrorBoundary name="RoomWidgets">
            {/* The Wired camera sits right above the room canvas: every room widget and the chat draw over it, except Skip. */}
            <WidgetErrorBoundary name="CinematicCamera">
                <CinematicCameraView />
            </WidgetErrorBoundary>
            <div className="absolute top-0 left-0 pointer-events-none size-full">
                <PluginAvatarPartsView />
                <WidgetErrorBoundary name="VariableLeaderboard">
                    <VariableLeaderboardOverlayView />
                </WidgetErrorBoundary>
                <WidgetErrorBoundary name="FurnitureLabel">
                    <FurnitureLabelWidgetView />
                </WidgetErrorBoundary>
                <WidgetErrorBoundary name="FurnitureWidgets">
                    <FurnitureWidgetsView />
                </WidgetErrorBoundary>
                <WidgetErrorBoundary name="WalkStick">
                    <WalkStickView />
                </WidgetErrorBoundary>
            </div>
            <WidgetErrorBoundary name="AvatarInfoWidget">
                <AvatarInfoWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="ChatWidget">
                <ChatWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="ChatInput">
                <ChatInputView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="RoomKeybind">
                <RoomKeybindView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="DoorbellWidget">
                <DoorbellWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="BuildHeightWidget">
                <BuildHeightWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="TouchPlacement">
                <TouchPlacementView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="RoomToolsWidget">
                <RoomToolsWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="RoomFilterWordsWidget">
                <RoomFilterWordsWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="RoomThumbnailWidget">
                <RoomThumbnailWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="FurniChooserWidget">
                <FurniChooserWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="PetPackageWidget">
                <PetPackageWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="UserChooserWidget">
                <UserChooserWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="PollWidget">
                <PollWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="WordQuizWidget">
                <WordQuizWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="FriendRequestWidget">
                <FriendRequestWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="FurnitureLabelSettings">
                <FurnitureLabelSettingsView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="WiredLink">
                <WiredLinkWidgetView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="WiredUi">
                <WiredUiView />
            </WidgetErrorBoundary>
            <PluginScreenPartsView place="room" />
        </WidgetErrorBoundary>
    );
};
