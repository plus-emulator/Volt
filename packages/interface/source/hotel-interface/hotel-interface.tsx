import type { RoomVisit } from '@volt/world';
import { render } from '@solidjs/web';
import { Errored, lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { ConnectionScreen } from '../connection-screen/connection-screen.tsx';
import { FirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { InterfacePart, PartReplacements } from '../interface-part/interface-part.tsx';
import { HotelPanels } from '../hotel-panels/hotel-panels.tsx';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';
import { RoomInterface } from '../room-interface/room-interface.tsx';
import { OpenCompetition } from './open-competition.tsx';
import { OpenContributions } from './open-contributions.tsx';
import { OpenEntryPanel } from './open-entry-panel.tsx';
import { OpenForums } from './open-forums.tsx';
import { OpenGroups } from './open-groups.tsx';
import { OpenGuides } from './open-guides.tsx';
import { OpenLobbyOffer } from './open-lobby-offer.tsx';
import { OpenGuidance } from './open-guidance.tsx';
import { OpenReport } from './open-report.tsx';
import { OpenRoomQueue } from './open-room-queue.tsx';
import { OpenStaffDesk } from './open-staff-desk.tsx';
import { OpenProfile } from './open-profile.tsx';
import { OpenAnnouncements } from './open-announcements.tsx';
import { TextReplacements } from '../text-replacing.ts';
import { PanelArtLoader } from '../panel-art.ts';
import { PainterProvider } from '../painters.ts';
import { WindowTextProvider } from '../window-text-provider.tsx';

const ArenaScreen = lazy(() => import('../arena-screen/arena-screen.tsx'), { export: 'ArenaScreen' });
const FirstVisit = lazy(() => import('../first-visit/first-visit.tsx'), { export: 'FirstVisit' });
const UpdateBar = lazy(() => import('../update-bar/update-bar.tsx'), { export: 'UpdateBar' });
const HotelView = lazy(() => import('../hotel-view/hotel-view.tsx'), { export: 'HotelView' });

const HOTEL_VIEW_PHASES: ReadonlySet<RoomVisit['phase']> = new Set(['outside', 'queueing', 'waitingAtDoor']);

interface HotelInterfaceProps {
  readonly controls: HotelControls;
}

const SignedInWindows = (props: HotelInterfaceProps) => (
  <>
    <InterfacePart name="profile">
      <OpenProfile controls={props.controls} />
    </InterfacePart>
    <OpenContributions contributions={props.controls.contributions} />
    <InterfacePart name="group-windows">
      <OpenGroups controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="forums">
      <OpenForums controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="report">
      <OpenReport controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="staff-desk">
      <OpenStaffDesk controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="competition">
      <OpenCompetition controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="guide-windows">
      <OpenGuides controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="lobby-offer">
      <OpenLobbyOffer controls={props.controls} />
    </InterfacePart>
    <InterfacePart name="guidance">
      <OpenGuidance controls={props.controls} />
    </InterfacePart>
  </>
);

const SignedInInterface = (props: HotelInterfaceProps) => {
  const { firstVisit, room, snowstorm, updates } = props.controls;
  const canBuild = followSource(room, (source) => source.canBuild);
  const visit = followSource(room, (source): RoomVisit => source.visit);
  const isPlaying = followSource(snowstorm.snowstorm, (source) => source.isPlaying);
  const isFirstVisit = followSource(firstVisit.firstVisit, (source) => source.step !== undefined);
  return (
    <>
      <Show when={!isPlaying() && !isFirstVisit()}>
        <Show when={visit().phase === 'inside'}>
          <RoomInterface controls={props.controls} canBuild={canBuild()} />
        </Show>
        <HotelPanels controls={props.controls} canBuild={canBuild()} visit={visit()} />
        <LoadedPanel when={HOTEL_VIEW_PHASES.has(visit().phase)}>
          <InterfacePart name="hotel-view">
            <HotelView controls={props.controls} />
          </InterfacePart>
        </LoadedPanel>
        <InterfacePart name="entry">
          <OpenEntryPanel controls={props.controls} visit={visit()} />
        </InterfacePart>
        <InterfacePart name="room-queue">
          <OpenRoomQueue controls={props.controls} visit={visit()} />
        </InterfacePart>
        <SignedInWindows controls={props.controls} />
      </Show>
      <LoadedPanel when={isFirstVisit()}>
        <InterfacePart name="first-visit">
          <FirstVisit controls={props.controls} />
        </InterfacePart>
      </LoadedPanel>
      <LoadedPanel when={isPlaying()}>
        <InterfacePart name="arena">
          <ArenaScreen controls={props.controls} />
        </InterfacePart>
      </LoadedPanel>
      <Show when={!isFirstVisit()}>
        <InterfacePart name="announcements">
          <OpenAnnouncements controls={props.controls} />
        </InterfacePart>
      </Show>
      <LoadedPanel when={updates.notice()}>
        {(notice) => <UpdateBar controls={updates} notice={notice()} />}
      </LoadedPanel>
    </>
  );
};

const HotelInterface = (props: HotelInterfaceProps) => {
  const { connection, logoutUrl, safety, waitingLines } = props.controls;
  const ban = followSource(safety.ownSanctions, (source) => source.ban);
  return (
    <Show
      when={connection() === 'signedIn'}
      fallback={
        <ConnectionScreen status={connection()} ban={ban()} waitingLines={waitingLines()} logoutUrl={logoutUrl} />
      }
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
                <PartReplacements value={controls.contributions.partReplacements}>
                  <TextReplacements value={controls.contributions.textReplacing}>
                    <HotelInterface controls={controls} />
                  </TextReplacements>
                </PartReplacements>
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
