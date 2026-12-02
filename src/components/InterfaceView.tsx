import { AnimatePresence, motion } from 'framer-motion';
import { FC } from 'react';
import type { PartProps } from '../../packages/plugin-sdk';
import { InterfacePart } from '../shell/interfaceParts';
import { AchievementsView } from './achievements/AchievementsView';
import { AvatarEditorView } from './avatar-editor/AvatarEditorView';
import { BadgeLeaderboardView } from './badge-leaderboard/BadgeLeaderboardView';
import { CameraWidgetView } from './camera/CameraWidgetView';
import { CampaignView } from './campaign/CampaignView';
import { CatalogView } from './catalog/CatalogView';
import { ChatHistoryView } from './chat-history/ChatHistoryView';
import { CollectiblesHubView } from './collectibles/CollectiblesHubView';
import { CollectiblesRewardBoxView } from './collectibles/CollectiblesRewardBoxView';
import { CursedDragonAdoptionView } from './cursed-dragon-adoption/CursedDragonAdoptionView';
import { FloorplanEditorView } from './floorplan-editor/FloorplanEditorView';
import { FriendsView } from './friends/FriendsView';
import { GameCenterView } from './game-center/GameCenterView';
import { SnowWarView } from './game-center/views/snowwar/SnowWarView';
import { GroupsView } from './groups/GroupsView';
import { GroupForumView } from './groups/views/forums/GroupForumView';
import { GuideToolView } from './guide-tool/GuideToolView';
import { HabboPagesViewer } from './habbopages/HabboPagesViewer';
import { HcCenterView } from './hc-center/HcCenterView';
import { HelpView } from './help/HelpView';
import { HotelView } from './hotel-view/HotelView';
import { InstallPromptView } from './install-prompt/InstallPromptView';
import { InventoryView } from './inventory/InventoryView';
import { ModToolsView } from './mod-tools/ModToolsView';
import { NavigatorWindowsView } from './navigator/NavigatorWindowsView';
import { DailyTasksView } from './quests/DailyTasksView';
import { QuestCompletedView } from './quests/QuestCompletedView';
import { QuestsView } from './quests/QuestsView';
import { RewardTrackView } from './quests/RewardTrackView';
import { RightSideView } from './right-side/RightSideView';
import { RoomView } from './room/RoomView';
import { HabbiconHubView } from './room/widgets/chat-input/HabbiconHubView';
import { TraxEditorView } from './trax-editor/TraxEditorView';
import { UserProfileView } from './user-profile/UserProfileView';
import { UserSettingsView } from './user-settings/UserSettingsView';
import { VaultView } from './vault/VaultView';
import { VariablesExplorerView } from './variables-explorer/VariablesExplorerView';
import { VoltbubbleHiddenView } from './voltbubblehidden/VoltbubbleHiddenView';
import { WiredView } from './wired/WiredView';
import { WiredCreatorToolsView } from './wired-tools/WiredCreatorToolsView';
import { WiredTransactionLogsView } from './wired-tools/WiredTransactionLogsView';

/** The interface of Volt: the root part. A theme can draw its own root, and the shell around it stays. */
export const InterfaceView: FC<PartProps['core.root']> = ({ isInRoom }) => (
    <>
        <AnimatePresence>
            {!isInRoom && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <HotelView />
                </motion.div>
            )}
        </AnimatePresence>
        <InterfacePart id="core.toolbar" isInRoom={isInRoom} />
        <ModToolsView />
        <WiredCreatorToolsView />
        <WiredTransactionLogsView />
        <VariablesExplorerView />
        <RoomView />
        <ChatHistoryView />
        <WiredView />
        <AvatarEditorView />
        <BadgeLeaderboardView />
        <AchievementsView />
        <HabbiconHubView />
        <InterfacePart id="core.navigator" />
        <NavigatorWindowsView />
        <VoltbubbleHiddenView />
        <InventoryView />
        <CatalogView />
        <CursedDragonAdoptionView />
        <CollectiblesHubView />
        <CollectiblesRewardBoxView />
        <FriendsView />
        <RightSideView />
        <UserSettingsView />
        <VaultView />
        <QuestsView />
        <QuestCompletedView />
        <DailyTasksView />
        <RewardTrackView />
        <UserProfileView />
        <GroupsView />
        <GroupForumView />
        <CameraWidgetView />
        <HelpView />
        <HabboPagesViewer />
        <GuideToolView />
        <HcCenterView />
        <CampaignView />
        <GameCenterView />
        <SnowWarView />
        <FloorplanEditorView />
        <TraxEditorView />
        <InstallPromptView />
    </>
);
