import type { RoomVisit } from '@volt/world';
import { type Component, type ComponentProps, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import type { PanelToggles } from './panel-names.ts';

interface HomeButtonProps extends PanelToggles {
  readonly button: Component<ComponentProps<typeof ToolbarButton>>;
  readonly navigation: NavigatorControls;
  readonly visit: RoomVisit;
}

export const HomeButton = (props: HomeButtonProps) => {
  const homeRoomId = followSource(props.navigation.navigator, (navigator) => navigator.homeRoomId);
  const goHome = (): void => {
    if (homeRoomId() > 0) props.navigation.enterRoom(homeRoomId());
    else props.onToggle('navigator');
  };
  return (
    <Show
      when={props.visit.phase !== 'outside'}
      fallback={
        <props.button
          icon={<ArtIcon name="home-room" title="Home" />}
          iconAt={[6, 5]}
          title="Go to your home room"
          onPress={goHome}
        />
      }
    >
      <props.button
        icon={<ArtIcon name="hotel-view" title="Leave" />}
        iconAt={[8, 5]}
        title="Go to the Hotel view"
        onPress={props.navigation.leaveRoom}
      />
    </Show>
  );
};
