import type { RoomVisit } from '@volt/world';
import { type Component, type ComponentProps, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import type { PanelToggles } from '../panel-names.ts';

interface HomeButtonProps extends PanelToggles {
  readonly controls: Pick<HotelControls, 'navigator'>;
  readonly button: Component<ComponentProps<typeof ToolbarButton>>;
  readonly caption: 'label' | 'tooltip';
  readonly visit: RoomVisit;
}

export const HomeButton = (props: HomeButtonProps) => {
  const readText = useFirstRoomTexts();
  const homeRoomId = followSource(props.controls.navigator.navigator, (navigator) => navigator.homeRoomId);
  const goHome = (): void => {
    if (homeRoomId() > 0) props.controls.navigator.enterRoom(homeRoomId());
    else props.onToggle('navigator');
  };
  return (
    <Show
      when={props.visit.phase !== 'outside'}
      fallback={
        <props.button
          landmark="home-room"
          icon={<ArtIcon name="home-room" title="Home" />}
          iconAt={[6, 5]}
          title={readText(`toolbar.icon.${props.caption}.exitroom.home`)}
          onPress={goHome}
        />
      }
    >
      <props.button
        landmark="hotel-view"
        icon={<ArtIcon name="hotel-view" title="Leave" />}
        iconAt={[8, 5]}
        title={readText(`toolbar.icon.${props.caption}.exitroom.hotelview`)}
        onPress={props.controls.navigator.leaveRoom}
      />
    </Show>
  );
};
