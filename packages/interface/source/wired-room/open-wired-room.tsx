import { createMemo, lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { RoomControls } from '../room-controls.ts';
import type { OpenScreensProps } from './open-screens.tsx';

const CinematicStage = lazy(() => import('../cinematic-stage/cinematic-stage.tsx'), { export: 'CinematicStage' });
const FurnitureLabels = lazy(() => import('../furniture-labels/furniture-labels.tsx'), { export: 'FurnitureLabels' });
const HolderMenu = lazy(() => import('../holder-menu/holder-menu.tsx'), { export: 'HolderMenu' });
const LinkPanel = lazy(() => import('../link-panel/link-panel.tsx'), { export: 'LinkPanel' });
const OpenScreens = lazy(() => import('./open-screens.tsx'), { export: 'OpenScreens' });
const RankingBoards = lazy(() => import('../ranking-boards/ranking-boards.tsx'), { export: 'RankingBoards' });
const VariablePictures = lazy(() => import('../variable-pictures/variable-pictures.tsx'), {
  export: 'VariablePictures',
});

interface OpenWiredRoomProps extends RoomControls, OpenScreensProps {
  readonly navigation: NavigatorControls;
}

export const OpenWiredRoom = (props: OpenWiredRoomProps) => {
  const hasCinematic = followSource(props.wiredRoom.snapshot.cinematic, ({ hasStarted }) => hasStarted);
  const hasLabels = followSource(props.wiredRoom.snapshot.labels, ({ byFurnitureId }) => byFurnitureId.size > 0);
  const hasPictures = followSource(props.wiredRoom.snapshot.pictures, ({ piles }) => piles.length > 0);
  const hasShownPictures = createMemo((hasShown = false) => hasShown || hasPictures());
  const hasRankings = followSource(props.wiredRoom.snapshot.rankings, ({ shown }) => shown.length > 0);
  const hasScreenWindow = followSource(
    props.wiredRoom.snapshot.screens,
    ({ hasPlayerMadeScreens, setup, shown }) => hasPlayerMadeScreens || setup !== undefined || shown.length > 0,
  );
  const link = followSource(props.wiredRoom.snapshot.links, ({ open }) => open);
  const menu = followSource(props.wiredRoom.snapshot.clicks, (clicks) => clicks.menu);
  return (
    <>
      <LoadedPanel when={hasCinematic()}>
        <CinematicStage {...props} />
      </LoadedPanel>
      <LoadedPanel when={hasShownPictures()}>
        <VariablePictures {...props} />
      </LoadedPanel>
      <LoadedPanel when={hasRankings() || props.wiredRoom.rankings.draft() !== undefined}>
        <RankingBoards {...props} />
      </LoadedPanel>
      <LoadedPanel when={hasLabels()}>
        <FurnitureLabels {...props} />
      </LoadedPanel>
      <LoadedPanel when={menu()} isKeyed>
        {(shown) => <HolderMenu menu={shown()} controls={props} />}
      </LoadedPanel>
      <LoadedPanel when={hasScreenWindow()}>
        <OpenScreens {...props} />
      </LoadedPanel>
      <LoadedPanel when={link()}>
        {(open) => (
          <LinkPanel
            link={open()}
            links={props.wiredRoom.snapshot.links}
            controls={props.wiredRoom.links}
            loadTexts={props.wiredRoom.loadTexts}
            onVisit={props.navigation.enterRoom}
          />
        )}
      </LoadedPanel>
    </>
  );
};
