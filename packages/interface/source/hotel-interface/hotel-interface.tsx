import type { RoomVisit } from '@volt/world';
import { render } from '@solidjs/web';
import { Errored, lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { ConnectionScreen } from '../connection-screen/connection-screen.tsx';
import { FirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { HotelPanels } from '../hotel-panels/hotel-panels.tsx';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';
import { RoomInterface } from '../room-interface/room-interface.tsx';
import { OpenContributions } from './open-contributions.tsx';
import { OpenEntryPanel } from './open-entry-panel.tsx';
import { OpenForums } from './open-forums.tsx';
import { OpenGroups } from './open-groups.tsx';
import { OpenReport } from './open-report.tsx';
import { OpenStaffDesk } from './open-staff-desk.tsx';
import { OpenProfile } from './open-profile.tsx';
import { OpenAnnouncements } from './open-announcements.tsx';
import { PanelArtLoader } from '../panel-art.ts';
import { PainterProvider } from '../painters.ts';
import { WindowTextProvider } from '../window-text-provider.tsx';

const ArenaScreen = lazy(() => import('../arena-screen/arena-screen.tsx'), { export: 'ArenaScreen' });
const HotelView = lazy(() => import('../hotel-view/hotel-view.tsx'), { export: 'HotelView' });

interface HotelInterfaceProps {
  readonly controls: HotelControls;
}

interface HotelStageProps extends HotelInterfaceProps {
  readonly canBuild: boolean;
  readonly visit: RoomVisit;
}

const HotelStage = (props: HotelStageProps) => (
  <>
    <Show when={props.visit.phase === 'inside'}>
      <RoomInterface controls={props.controls} canBuild={props.canBuild} />
    </Show>
    <HotelPanels controls={props.controls} canBuild={props.canBuild} visit={props.visit} />
    <LoadedPanel when={props.visit.phase === 'waitingAtDoor' || props.visit.phase === 'outside'}>
      <HotelView
        news={props.controls.hotelNews}
        player={props.controls.player}
        parts={props.controls.contributions.parts.hotelView}
      />
    </LoadedPanel>
  </>
);

const SignedInInterface = (props: HotelInterfaceProps) => {
  const { contributions, room, snowstorm } = props.controls;
  const canBuild = followSource(room, (source) => source.canBuild);
  const visit = followSource(room, (source): RoomVisit => source.visit);
  const isPlaying = followSource(snowstorm.snowstorm, (source) => source.isPlaying);
  return (
    <>
      <Show when={!isPlaying()}>
        <HotelStage controls={props.controls} canBuild={canBuild()} visit={visit()} />
        <OpenEntryPanel navigation={props.controls.navigator} visit={visit()} />
        <OpenProfile controls={props.controls} />
        <OpenContributions contributions={contributions} />
        <OpenGroups controls={props.controls} />
        <OpenForums controls={props.controls} />
        <OpenReport controls={props.controls} />
        <OpenStaffDesk controls={props.controls} />
      </Show>
      <LoadedPanel when={isPlaying()}>
        <ArenaScreen controls={props.controls} />
      </LoadedPanel>
      <OpenAnnouncements controls={props.controls} />
    </>
  );
};

const HotelInterface = (props: HotelInterfaceProps) => {
  const { connection, logoutUrl, waitingLines } = props.controls;
  return (
    <Show
      when={connection() === 'signedIn'}
      fallback={<ConnectionScreen status={connection()} waitingLines={waitingLines()} logoutUrl={logoutUrl} />}
    >
      <SignedInInterface controls={props.controls} />
    </Show>
  );
};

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
            <WindowTextProvider load={controls.loadWindowTexts}>
              <FirstRoomTexts value={controls.firstRoomTexts}>
                <HotelInterface controls={controls} />
              </FirstRoomTexts>
            </WindowTextProvider>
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
