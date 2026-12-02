import { ComponentType, createContext, FC, Suspense, useContext, useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import type { PartId, PartProps } from '../../packages/plugin-sdk';
import { localizeWithFallback } from '../api';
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
import { RightSideView } from '../components/right-side/RightSideView';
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
import { failThemePart, usePluginStatus } from '../plugins/pluginStatus';
import { createVoltStore } from '../state/createVoltStore';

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

export const isPartId = (id: unknown): id is PartId => typeof id === 'string' && Object.hasOwn(VOLT_PARTS, id);

/** The parts a theme drew in the place of Volt parts. */
export const usePartReplacements = createVoltStore<{ parts: Readonly<Partial<Record<PartId, ComponentType<any>>>> }>()(() => ({ parts: {} }));

const PartNotice: FC<{ id: PartId }> = ({ id }) => (
    <div data-volt-part="part-failed" className="pointer-events-none fixed bottom-[60px] left-[4px] z-[200] bg-black/75 px-[6px] py-[3px] text-[11px] text-white">
        {localizeWithFallback('volt.part.failed', `${id} stopped after an error.`)}
    </div>
);

const PART_WAIT_MS = 3_000;

/** Draws nothing while a theme part loads, so a part that loads fast never shows the Volt part first. A part that takes too long fails. */
const PartWait: FC<{ id: PartId }> = ({ id }) => {
    useEffect(() => {
        const timer = window.setTimeout(() => {
            console.error(`[theme] ${id}: the theme part is not drawn after ${PART_WAIT_MS / 1000} seconds, so Volt draws its own part`);
            failThemePart(id, new Error(`the part was not drawn after ${PART_WAIT_MS / 1000} seconds`));
        }, PART_WAIT_MS);

        return () => window.clearTimeout(timer);
    }, [id]);

    return null;
};

/** The id of the theme part that is drawing, so that part can draw the Volt part of its own id inside itself. */
const ThemePartContext = createContext<PartId | null>(null);

type InterfacePartProps<Id extends PartId> = { id: Id } & PartProps[Id];

/** Draws a part, or the part a theme put in its place. Each one has its own guard, so an error stays inside the part. A failed theme part stays replaced by the Volt part. */
export const InterfacePart = <Id extends PartId>({ id, ...props }: InterfacePartProps<Id>) => {
    const Replacement: ComponentType<any> = usePartReplacements((state) => state.parts[id]);
    const hasFailed = usePluginStatus((state) => state.theme?.failedParts?.includes(id) ?? false);
    const isInsideOwnReplacement = useContext(ThemePartContext) === id;
    const VoltPart = VOLT_PARTS[id] as ComponentType<any>;
    // The keys keep the guard of the Volt part apart from the guard of the theme part, so it does not take over a caught error.
    const voltPart = (
        <ErrorBoundary key="volt" fallback={<PartNotice id={id} />} onError={(error) => console.error(`[parts] ${id}: the Volt part failed to draw`, error)}>
            <VoltPart {...props} />
        </ErrorBoundary>
    );

    if (!Replacement || hasFailed || isInsideOwnReplacement) return voltPart;

    const onThemePartError = (error: Error) => {
        console.error(`[theme] ${id}: the theme part failed to draw, so Volt draws its own part`, error);
        failThemePart(id, error);
    };

    return (
        <ErrorBoundary key="theme" fallback={null} onError={onThemePartError}>
            <Suspense fallback={<PartWait id={id} />}>
                <ThemePartContext value={id}>
                    <Replacement {...props} />
                </ThemePartContext>
            </Suspense>
        </ErrorBoundary>
    );
};
