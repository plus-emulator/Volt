import { FC } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { AchievementsJobs } from '../components/achievements/AchievementsJobs';
import { AvatarEditorJobs } from '../components/avatar-editor/AvatarEditorJobs';
import { BadgeLeaderboardJobs } from '../components/badge-leaderboard/BadgeLeaderboardJobs';
import { CameraWidgetJobs } from '../components/camera/CameraWidgetJobs';
import { CampaignJobs } from '../components/campaign/CampaignJobs';
import { CatalogJobs } from '../components/catalog/CatalogJobs';
import { ChatHistoryJobs } from '../components/chat-history/ChatHistoryJobs';
import { CollectiblesHubJobs } from '../components/collectibles/CollectiblesHubJobs';
import { CollectiblesRewardBoxJobs } from '../components/collectibles/CollectiblesRewardBoxJobs';
import { CursedDragonAdoptionJobs } from '../components/cursed-dragon-adoption/CursedDragonAdoptionJobs';
import { FloorplanEditorJobs } from '../components/floorplan-editor/FloorplanEditorJobs';
import { FriendsJobs } from '../components/friends/FriendsJobs';
import { GameCenterJobs } from '../components/game-center/GameCenterJobs';
import { SnowWarJobs } from '../components/game-center/views/snowwar/SnowWarJobs';
import { GroupsJobs } from '../components/groups/GroupsJobs';
import { GroupForumJobs } from '../components/groups/views/forums/GroupForumJobs';
import { GuideToolJobs } from '../components/guide-tool/GuideToolJobs';
import { HabboPagesJobs } from '../components/habbopages/HabboPagesJobs';
import { HcCenterJobs } from '../components/hc-center/HcCenterJobs';
import { HelpJobs } from '../components/help/HelpJobs';
import { InventoryJobs } from '../components/inventory/InventoryJobs';
import { ModToolsJobs } from '../components/mod-tools/ModToolsJobs';
import { NavigatorJobs } from '../components/navigator/NavigatorJobs';
import { NavigatorWindowsJobs } from '../components/navigator/NavigatorWindowsJobs';
import { DailyTasksJobs } from '../components/quests/DailyTasksJobs';
import { QuestsJobs } from '../components/quests/QuestsJobs';
import { RewardTrackJobs } from '../components/quests/RewardTrackJobs';
import { RightSideJobs } from '../components/right-side/RightSideJobs';
import { RoomJobs } from '../components/room/RoomJobs';
import { ToolbarJobs } from '../components/toolbar/ToolbarJobs';
import { TraxEditorJobs } from '../components/trax-editor/TraxEditorJobs';
import { UserProfileJobs } from '../components/user-profile/UserProfileJobs';
import { UserSettingsJobs } from '../components/user-settings/UserSettingsJobs';
import { VaultJobs } from '../components/vault/VaultJobs';
import { VoltbubbleHiddenJobs } from '../components/voltbubblehidden/VoltbubbleHiddenJobs';
import { WiredCreatorToolsJobs } from '../components/wired-tools/WiredCreatorToolsJobs';
import { WiredTransactionLogsJobs } from '../components/wired-tools/WiredTransactionLogsJobs';

/** Work that parts do for the whole client: links, data that comes once, and events others need. It runs whatever parts the theme draws. */
const JOBS: readonly (readonly [name: string, job: FC<{}>])[] = [
    ['toolbar', ToolbarJobs],
    ['room', RoomJobs],
    ['mod-tools', ModToolsJobs],
    ['wired-creator-tools', WiredCreatorToolsJobs],
    ['wired-transaction-logs', WiredTransactionLogsJobs],
    ['chat-history', ChatHistoryJobs],
    ['avatar-editor', AvatarEditorJobs],
    ['badge-leaderboard', BadgeLeaderboardJobs],
    ['achievements', AchievementsJobs],
    ['navigator', NavigatorJobs],
    ['navigator-windows', NavigatorWindowsJobs],
    ['voltbubble-hidden', VoltbubbleHiddenJobs],
    ['inventory', InventoryJobs],
    ['catalog', CatalogJobs],
    ['cursed-dragon-adoption', CursedDragonAdoptionJobs],
    ['collectibles-hub', CollectiblesHubJobs],
    ['collectibles-reward-box', CollectiblesRewardBoxJobs],
    ['friends', FriendsJobs],
    ['right-side', RightSideJobs],
    ['user-settings', UserSettingsJobs],
    ['vault', VaultJobs],
    ['quests', QuestsJobs],
    ['daily-tasks', DailyTasksJobs],
    ['reward-track', RewardTrackJobs],
    ['user-profile', UserProfileJobs],
    ['groups', GroupsJobs],
    ['group-forum', GroupForumJobs],
    ['camera', CameraWidgetJobs],
    ['help', HelpJobs],
    ['habbo-pages', HabboPagesJobs],
    ['guide-tool', GuideToolJobs],
    ['hc-center', HcCenterJobs],
    ['campaign', CampaignJobs],
    ['game-center', GameCenterJobs],
    ['snow-war', SnowWarJobs],
    ['floorplan-editor', FloorplanEditorJobs],
    ['trax-editor', TraxEditorJobs]
];

/** Each job has its own guard, so one failed job does not stop the client or the other jobs. */
export const InterfaceJobs: FC<{}> = () =>
    JOBS.map(([name, Job]) => (
        <ErrorBoundary key={name} fallback={null} onError={(error) => console.error(`[jobs] ${name}: the job stopped after an error`, error)}>
            <Job />
        </ErrorBoundary>
    ));
