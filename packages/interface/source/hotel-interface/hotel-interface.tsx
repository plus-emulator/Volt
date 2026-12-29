import type { RoomVisit } from '@volt/world';
import { render } from '@solidjs/web';
import { type Accessor, Errored, lazy, Match, Show, Switch } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { CameraControls } from '../camera-controls.ts';
import type { HabboPageControls } from '../habbo-page-controls.ts';
import type { CatalogueControls, WarehouseCatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import type { FigureControls } from '../figure-controls.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { FloorPreviewOpener } from '../floor-preview.ts';
import { HotelPanels } from '../hotel-panels/hotel-panels.tsx';
import type { PanelRequest } from '../hotel-panels/panel-names.ts';
import type { HotelNewsControls } from '../hotel-news-controls.ts';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomControls } from '../room-controls.ts';
import { RoomInterface } from '../room-interface/room-interface.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { OpenContributions } from './open-contributions.tsx';
import { OpenEntryPanel } from './open-entry-panel.tsx';
import { OpenForums } from './open-forums.tsx';
import { OpenGroups } from './open-groups.tsx';
import { OpenReport } from './open-report.tsx';
import { OpenStaffDesk } from './open-staff-desk.tsx';
import { OpenProfile } from './open-profile.tsx';
import { OpenAnnouncements } from './open-announcements.tsx';
import { PanelArtLoader } from '../panel-art.ts';
import { type Painters, PainterProvider } from '../painters.ts';

const ArenaScreen = lazy(() => import('../arena-screen/arena-screen.tsx'), { export: 'ArenaScreen' });
const HotelView = lazy(() => import('../hotel-view/hotel-view.tsx'), { export: 'HotelView' });

export type ConnectionStatus =
  | 'connecting'
  | 'signedIn'
  | 'refused'
  | 'silent'
  | 'ended'
  | 'unreachable'
  | 'banned'
  | 'elsewhere'
  | 'idle'
  | 'closed'
  | 'maintenance';

export interface HotelControls extends RoomControls {
  readonly announcements: AnnouncementControls;
  readonly camera: CameraControls;
  readonly connection: Accessor<ConnectionStatus>;
  readonly waitingLines: Accessor<readonly string[]>;
  readonly habboPages: HabboPageControls;
  readonly loadPanelArt: (name: string) => void;
  readonly logoutUrl: string | undefined;
  readonly market: MarketplaceControls;
  readonly navigation: NavigatorControls;
  readonly news: HotelNewsControls;
  readonly openFloorPreview: FloorPreviewOpener;
  readonly ownership: OwnershipControls;
  readonly painters: Painters;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly preferences: PreferenceControls;
  readonly progress: ProgressControls;
  readonly shop: CatalogueControls;
  readonly snowstorm: SnowstormControls;
  readonly figure: FigureControls;
  readonly friends: FriendsControls;
  readonly warehouse: WarehouseCatalogueControls;
  readonly wiredMenu: WiredMenuControls;
}

interface ConnectionMessage {
  readonly title?: string;
  readonly explanation?: string;
}

const CONNECTION_MESSAGES: Readonly<Record<ConnectionStatus, ConnectionMessage>> = {
  connecting: {},
  signedIn: {},
  refused: { title: 'Your login has expired', explanation: 'Open the hotel from the website again.' },
  silent: {
    title: 'The hotel stopped answering',
    explanation: 'Check your internet connection, then open the hotel from the website again.',
  },
  ended: {
    title: 'You were signed out',
    explanation: 'Perhaps you signed in somewhere else. To play here, open the hotel from the website again.',
  },
  unreachable: {
    title: 'The hotel cannot be reached',
    explanation: 'It may be restarting. Open the hotel from the website again in a few minutes.',
  },
  banned: { title: 'You were banned', explanation: 'You cannot play in the hotel until the ban ends.' },
  elsewhere: {
    title: 'You signed in somewhere else',
    explanation: 'The hotel is open in another window. To play here, open the hotel from the website again.',
  },
  idle: { title: 'You were away too long', explanation: 'To play again, open the hotel from the website.' },
  closed: { title: 'The hotel is closed', explanation: 'Open the hotel from the website again when it opens.' },
  maintenance: {
    title: 'Maintenance break',
    explanation: 'The hotel is closed for maintenance. Open the hotel from the website again in a few minutes.',
  },
};

interface HotelStageProps extends HotelControls {
  readonly canBuild: boolean;
  readonly visit: RoomVisit;
}

const HotelStage = (props: HotelStageProps) => (
  <>
    <Switch>
      <Match when={props.visit.phase === 'inside'}>
        <RoomInterface {...props} canBuild={props.canBuild} />
      </Match>
      <Match when={props.visit.phase === 'entering'}>
        <LoadingScreen title="Loading room…" />
      </Match>
    </Switch>
    <LoadedPanel when={props.visit.phase === 'waitingAtDoor' || props.visit.phase === 'outside'}>
      <HotelView news={props.news} player={props.player} parts={props.contributions.parts.hotelView} />
    </LoadedPanel>
  </>
);

const SignedInInterface = (props: HotelControls) => {
  const canBuild = followSource(props.room, (room) => room.canBuild);
  const visit = followSource(props.room, (room): RoomVisit => room.visit);
  const isPlaying = followSource(props.snowstorm.snowstorm, (snowstorm) => snowstorm.isPlaying);
  return (
    <>
      <Show when={!isPlaying()}>
        <HotelStage {...props} canBuild={canBuild()} visit={visit()} />
        <HotelPanels {...props} canBuild={canBuild()} visit={visit()} />
        <OpenEntryPanel navigation={props.navigation} visit={visit()} />
        <OpenProfile {...props} />
        <OpenContributions contributions={props.contributions} />
        <OpenGroups {...props} />
        <OpenForums {...props} />
        <OpenReport {...props} />
        <OpenStaffDesk {...props} />
      </Show>
      <LoadedPanel when={isPlaying()}>
        <ArenaScreen controls={props.snowstorm} />
      </LoadedPanel>
      <OpenAnnouncements announcements={props.announcements} badges={props.badges} progress={props.progress} />
    </>
  );
};

const HotelInterface = (props: HotelControls) => (
  <Show
    when={props.connection() === 'signedIn'}
    fallback={
      <LoadingScreen
        {...CONNECTION_MESSAGES[props.connection()]}
        hasPhoto
        waitingLines={props.waitingLines()}
        logoutUrl={props.logoutUrl}
      />
    }
  >
    <SignedInInterface {...props} />
  </Show>
);

export const showHotelInterface = (container: Element, controls: HotelControls): void => {
  render(
    () => (
      <Errored
        fallback={(error) => {
          reportError(error());
          return (
            <LoadingScreen
              title="Something went wrong"
              explanation="Open the hotel from the website again."
              logoutUrl={controls.logoutUrl}
            />
          );
        }}
      >
        <PanelArtLoader value={controls.loadPanelArt}>
          <PainterProvider value={controls.painters}>
            <HotelInterface {...controls} />
          </PainterProvider>
        </PanelArtLoader>
      </Errored>
    ),
    container,
  );
};

export const showHotelMessage = (container: Element, message: string): void => {
  render(() => <LoadingScreen title="Loading failed" explanation={message} />, container);
};
