import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { RoomControls } from '../room-controls.ts';
import { OpenScreens, type OpenScreensProps } from './open-screens.tsx';

const CinematicStage = lazy(() => import('../cinematic-stage/cinematic-stage.tsx'), { export: 'CinematicStage' });
const FurnitureLabels = lazy(() => import('../furniture-labels/furniture-labels.tsx'), { export: 'FurnitureLabels' });
const HolderMenu = lazy(() => import('../holder-menu/holder-menu.tsx'), { export: 'HolderMenu' });
const LinkPanel = lazy(() => import('../link-panel/link-panel.tsx'), { export: 'LinkPanel' });
const RankingBoards = lazy(() => import('../ranking-boards/ranking-boards.tsx'), { export: 'RankingBoards' });
const VariablePictures = lazy(() => import('../variable-pictures/variable-pictures.tsx'), {
  export: 'VariablePictures',
});

interface OpenWiredRoomProps extends RoomControls, OpenScreensProps {
  readonly navigation: NavigatorControls;
}

export const OpenWiredRoom = (props: OpenWiredRoomProps) => {
  const hasCinematic = followSource(props.wiredRoom.state.cinematic, ({ hasStarted }) => hasStarted);
  const hasLabels = followSource(props.wiredRoom.state.labels, ({ byFurnitureId }) => byFurnitureId.size > 0);
  const hasPictures = followSource(props.wiredRoom.state.pictures, ({ piles }) => piles.length > 0);
  const hasRankings = followSource(props.wiredRoom.state.rankings, ({ shown }) => shown.length > 0);
  const link = followSource(props.wiredRoom.state.links, ({ open }) => open);
  const menu = followSource(props.wiredRoom.state.clicks, (clicks) => clicks.menu);
  return (
    <>
      <LoadedPanel when={hasCinematic()}>
        <CinematicStage {...props} />
      </LoadedPanel>
      <LoadedPanel when={hasPictures()}>
        <VariablePictures {...props} />
      </LoadedPanel>
      <LoadedPanel when={hasRankings()}>
        <RankingBoards {...props} />
      </LoadedPanel>
      <LoadedPanel when={hasLabels()}>
        <FurnitureLabels {...props} />
      </LoadedPanel>
      <LoadedPanel when={menu()}>
        {(shown) => <HolderMenu menu={shown()} controls={props.wiredRoom} view={props.view} />}
      </LoadedPanel>
      <OpenScreens {...props} />
      <LoadedPanel when={link()}>
        {(open) => (
          <LinkPanel
            link={open()}
            links={props.wiredRoom.state.links}
            controls={props.wiredRoom.links}
            onVisit={props.navigation.enterRoom}
          />
        )}
      </LoadedPanel>
    </>
  );
};
