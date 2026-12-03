import { ComponentType } from 'react';
import type { PartId, PartProps } from '../../packages/plugin-sdk';
import { AchievementsView } from '../components/achievements/AchievementsView';
import { AvatarEditorView } from '../components/avatar-editor/AvatarEditorView';
import { BadgeLeaderboardView } from '../components/badge-leaderboard/BadgeLeaderboardView';
import { CameraWidgetView } from '../components/camera/CameraWidgetView';
import { CampaignView } from '../components/campaign/CampaignView';
import { CatalogView } from '../components/catalog/CatalogView';
import { ChatHistoryView } from '../components/chat-history/ChatHistoryView';
import { CollectiblesHubView } from '../components/collectibles/CollectiblesHubView';
import { CollectiblesRewardBoxView } from '../components/collectibles/CollectiblesRewardBoxView';
import { CursedDragonAdoptionView } from '../components/cursed-dragon-adoption/CursedDragonAdoptionView';
import { FloorplanEditorView } from '../components/floorplan-editor/FloorplanEditorView';
import { FriendsView } from '../components/friends/FriendsView';
import { GameCenterView } from '../components/game-center/GameCenterView';
import { SnowWarView } from '../components/game-center/views/snowwar/SnowWarView';
import { GroupsView } from '../components/groups/GroupsView';
import { GroupForumView } from '../components/groups/views/forums/GroupForumView';
import { GuideToolView } from '../components/guide-tool/GuideToolView';
import { HabboPagesViewer } from '../components/habbopages/HabboPagesViewer';
import { HcCenterView } from '../components/hc-center/HcCenterView';
import { HelpView } from '../components/help/HelpView';
import { HotelView } from '../components/hotel-view/HotelView';
import { InstallPromptView } from '../components/install-prompt/InstallPromptView';
import { InterfaceView } from '../components/InterfaceView';
import { InventoryView } from '../components/inventory/InventoryView';
import { ModToolsView } from '../components/mod-tools/ModToolsView';
import { NavigatorView } from '../components/navigator/NavigatorView';
import { NavigatorWindowsView } from '../components/navigator/NavigatorWindowsView';
import { DailyTasksView } from '../components/quests/DailyTasksView';
import { QuestCompletedView } from '../components/quests/QuestCompletedView';
import { QuestsView } from '../components/quests/QuestsView';
import { RewardTrackView } from '../components/quests/RewardTrackView';
import { PurseView } from '../components/purse/PurseView';
import { RightSideView } from '../components/right-side/RightSideView';
import { VoltInfoStandView } from '../components/room/widgets/avatar-info/infostand/VoltInfoStandView';
import { RoomView } from '../components/room/RoomView';
import { HabbiconHubView } from '../components/room/widgets/chat-input/HabbiconHubView';
import { ToolbarView } from '../components/toolbar/ToolbarView';
import { TraxEditorView } from '../components/trax-editor/TraxEditorView';
import { UserProfileView } from '../components/user-profile/UserProfileView';
import { UserSettingsView } from '../components/user-settings/UserSettingsView';
import { VaultView } from '../components/vault/VaultView';
import { VariablesExplorerView } from '../components/variables-explorer/VariablesExplorerView';
import { VoltbubbleHiddenView } from '../components/voltbubblehidden/VoltbubbleHiddenView';
import { WiredView } from '../components/wired/WiredView';
import { WiredCreatorToolsView } from '../components/wired-tools/WiredCreatorToolsView';
import { WiredTransactionLogsView } from '../components/wired-tools/WiredTransactionLogsView';

import { setVoltParts } from './interfacePart';

/** The parts of the interface that a theme can replace. The ids are part of the contract. */
export const VOLT_PARTS: { readonly [Id in PartId]: ComponentType<PartProps[Id]> } = {
    'core.root': InterfaceView,
    'core.hotel-view': HotelView,
    'core.toolbar': ToolbarView,
    'core.mod-tools': ModToolsView,
    'core.wired-creator-tools': WiredCreatorToolsView,
    'core.wired-transaction-logs': WiredTransactionLogsView,
    'core.variables-explorer': VariablesExplorerView,
    'core.room': RoomView,
    'core.chat-history': ChatHistoryView,
    'core.wired': WiredView,
    'core.avatar-editor': AvatarEditorView,
    'core.badge-leaderboard': BadgeLeaderboardView,
    'core.achievements': AchievementsView,
    'core.habbicon-hub': HabbiconHubView,
    'core.navigator': NavigatorView,
    'core.navigator-windows': NavigatorWindowsView,
    'core.voltbubble-hidden': VoltbubbleHiddenView,
    'core.inventory': InventoryView,
    'core.catalog': CatalogView,
    'core.cursed-dragon-adoption': CursedDragonAdoptionView,
    'core.collectibles-hub': CollectiblesHubView,
    'core.collectibles-reward-box': CollectiblesRewardBoxView,
    'core.friends': FriendsView,
    'core.right-side': RightSideView,
    'core.purse': PurseView,
    'core.infostand': VoltInfoStandView,
    'core.user-settings': UserSettingsView,
    'core.vault': VaultView,
    'core.quests': QuestsView,
    'core.quest-completed': QuestCompletedView,
    'core.daily-tasks': DailyTasksView,
    'core.reward-track': RewardTrackView,
    'core.user-profile': UserProfileView,
    'core.groups': GroupsView,
    'core.group-forum': GroupForumView,
    'core.camera': CameraWidgetView,
    'core.help': HelpView,
    'core.habbo-pages': HabboPagesViewer,
    'core.guide-tool': GuideToolView,
    'core.hc-center': HcCenterView,
    'core.campaign': CampaignView,
    'core.game-center': GameCenterView,
    'core.snow-war': SnowWarView,
    'core.floorplan-editor': FloorplanEditorView,
    'core.trax-editor': TraxEditorView,
    'core.install-prompt': InstallPromptView
};

setVoltParts(VOLT_PARTS);

export { InterfacePart, isPartId, usePartReplacements } from './interfacePart';
