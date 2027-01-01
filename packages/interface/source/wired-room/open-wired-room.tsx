import { createMemo, lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';

const CinematicStage = lazy(() => import('../cinematic-stage/cinematic-stage.tsx'), { export: 'CinematicStage' });
const FurnitureLabels = lazy(() => import('../furniture-labels/furniture-labels.tsx'), { export: 'FurnitureLabels' });
const HolderMenu = lazy(() => import('../holder-menu/holder-menu.tsx'), { export: 'HolderMenu' });
const LinkPanel = lazy(() => import('../link-panel/link-panel.tsx'), { export: 'LinkPanel' });
const OpenScreens = lazy(() => import('./open-screens.tsx'), { export: 'OpenScreens' });
const RankingBoards = lazy(() => import('../ranking-boards/ranking-boards.tsx'), { export: 'RankingBoards' });
const VariablePictures = lazy(() => import('../variable-pictures/variable-pictures.tsx'), {
  export: 'VariablePictures',
});

interface OpenWiredRoomProps {
  readonly controls: Pick<
    HotelControls,
    | 'building'
    | 'chatField'
    | 'navigator'
    | 'preferences'
    | 'profile'
    | 'room'
    | 'selection'
    | 'view'
    | 'wired'
    | 'wiredRoom'
  >;
}

export const OpenWiredRoom = (props: OpenWiredRoomProps) => {
  const hasCinematic = followSource(props.controls.wiredRoom.snapshot.cinematic, ({ hasStarted }) => hasStarted);
  const hasLabels = followSource(
    props.controls.wiredRoom.snapshot.labels,
    ({ byFurnitureId }) => byFurnitureId.size > 0,
  );
  const hasPictures = followSource(props.controls.wiredRoom.snapshot.pictures, ({ piles }) => piles.length > 0);
  const hasShownPictures = createMemo((hasShown = false) => hasShown || hasPictures());
  const hasRankings = followSource(props.controls.wiredRoom.snapshot.rankings, ({ shown }) => shown.length > 0);
  const hasScreenWindow = followSource(
    props.controls.wiredRoom.snapshot.screens,
    ({ hasPlayerMadeScreens, setup, shown }) => hasPlayerMadeScreens || setup !== undefined || shown.length > 0,
  );
  const link = followSource(props.controls.wiredRoom.snapshot.links, ({ open }) => open);
  const menu = followSource(props.controls.wiredRoom.snapshot.clicks, (clicks) => clicks.menu);
  return (
    <>
      <LoadedPanel when={hasCinematic()}>
        <CinematicStage controls={props.controls} />
      </LoadedPanel>
      <LoadedPanel when={hasShownPictures()}>
        <VariablePictures controls={props.controls} />
      </LoadedPanel>
      <LoadedPanel when={hasRankings() || props.controls.wiredRoom.rankingEdit.draft() !== undefined}>
        <RankingBoards controls={props.controls} />
      </LoadedPanel>
      <LoadedPanel when={hasLabels()}>
        <FurnitureLabels controls={props.controls} />
      </LoadedPanel>
      <LoadedPanel when={menu()} isKeyed>
        {(shown) => <HolderMenu menu={shown()} controls={props.controls} />}
      </LoadedPanel>
      <LoadedPanel when={hasScreenWindow()}>
        <OpenScreens controls={props.controls} />
      </LoadedPanel>
      <LoadedPanel when={link()}>
        {(open) => (
          <LinkPanel
            link={open()}
            links={props.controls.wiredRoom.snapshot.links}
            controls={props.controls.wiredRoom.links}
            loadTexts={props.controls.wired.loadTexts}
            onVisit={props.controls.navigator.enterRoom}
          />
        )}
      </LoadedPanel>
    </>
  );
};
