import type { RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { ProgressCount } from '../progress-count/progress-count.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import { PanelButton } from './panel-button.tsx';
import type { PanelToggles } from './panel-names.ts';

interface TravelButtonsProps extends PanelToggles {
  readonly navigation: NavigatorControls;
  readonly progress: ProgressControls;
  readonly visit: RoomVisit;
}

export const TravelButtons = (props: TravelButtonsProps) => {
  const homeRoomId = followSource(props.navigation.navigator, (navigator) => navigator.homeRoomId);
  const goHome = (): void => {
    if (homeRoomId() > 0) props.navigation.enterRoom(homeRoomId());
    else props.onToggle('navigator');
  };
  return (
    <>
      <Show
        when={props.visit.phase !== 'outside'}
        fallback={
          <ToolbarButton
            icon={<ArtIcon name="home-room" title="Home" />}
            iconAt={[6, 5]}
            title="Go to your home room"
            onPress={goHome}
          />
        }
      >
        <ToolbarButton
          icon={<ArtIcon name="hotel-view" title="Leave" />}
          iconAt={[8, 5]}
          title="Go to the Hotel view"
          onPress={props.navigation.leaveRoom}
        />
      </Show>
      <PanelButton name="navigator" iconAt={[0, 5]} title="Rooms" toggles={props} />
      <Show when={props.visit.phase === 'inside'}>
        <PanelButton name="progress" iconAt={[6, 1]} title="Progression" toggles={props}>
          <ProgressCount progress={props.progress.progress} />
        </PanelButton>
      </Show>
    </>
  );
};
