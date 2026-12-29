import { lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { RoomControls } from '../room-controls.ts';

const CinematicStage = lazy(() => import('../cinematic-stage/cinematic-stage.tsx'), { export: 'CinematicStage' });
const FurnitureLabels = lazy(() => import('../furniture-labels/furniture-labels.tsx'), { export: 'FurnitureLabels' });
const HolderMenu = lazy(() => import('../holder-menu/holder-menu.tsx'), { export: 'HolderMenu' });
const LinkPanel = lazy(() => import('../link-panel/link-panel.tsx'), { export: 'LinkPanel' });
const RankingBoards = lazy(() => import('../ranking-boards/ranking-boards.tsx'), { export: 'RankingBoards' });
const ScreenSetupPanel = lazy(() => import('../screen-setup-panel/screen-setup-panel.tsx'), {
  export: 'ScreenSetupPanel',
});
const WiredScreens = lazy(() => import('../wired-screens/wired-screens.tsx'), { export: 'WiredScreens' });
const VariablePictures = lazy(() => import('../variable-pictures/variable-pictures.tsx'), {
  export: 'VariablePictures',
});

interface OpenWiredRoomProps extends RoomControls {
  readonly navigation: NavigatorControls;
}

export const OpenWiredRoom = (props: OpenWiredRoomProps) => {
  const hasCinematic = followSource(props.wiredRoom.state.cinematic, ({ hasStarted }) => hasStarted);
  const hasLabels = followSource(props.wiredRoom.state.labels, ({ byFurnitureId }) => byFurnitureId.size > 0);
  const hasPictures = followSource(props.wiredRoom.state.pictures, ({ piles }) => piles.length > 0);
  const hasRankings = followSource(props.wiredRoom.state.rankings, ({ shown }) => shown.length > 0);
  const link = followSource(props.wiredRoom.state.links, ({ open }) => open);
  const menu = followSource(props.wiredRoom.state.clicks, (clicks) => clicks.menu);
  const hasScreens = followSource(props.wiredRoom.state.screens, ({ shown }) => shown.length > 0);
  const setup = followSource(props.wiredRoom.state.screens, (screens) => screens.setup);
  return (
    <Loading>
      <Show when={hasCinematic()}>
        <CinematicStage {...props} />
      </Show>
      <Show when={hasPictures()}>
        <VariablePictures {...props} />
      </Show>
      <Show when={hasRankings()}>
        <RankingBoards {...props} />
      </Show>
      <Show when={hasLabels()}>
        <FurnitureLabels {...props} />
      </Show>
      <Show when={menu()}>{(shown) => <HolderMenu menu={shown()} controls={props.wiredRoom} view={props.view} />}</Show>
      <Show when={hasScreens()}>
        <WiredScreens state={props.wiredRoom.state.screens} controls={props.wiredRoom.screens} />
      </Show>
      <Show when={link()}>
        {(open) => (
          <LinkPanel
            link={open()}
            links={props.wiredRoom.state.links}
            controls={props.wiredRoom.links}
            onVisit={props.navigation.enterRoom}
          />
        )}
      </Show>
      <Show when={setup()}>
        {(opened) => (
          <ScreenSetupPanel
            setup={opened()}
            controls={props.wiredRoom.screens}
            onClose={props.wiredRoom.state.screens.closeSetup}
          />
        )}
      </Show>
    </Loading>
  );
};
