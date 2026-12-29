import { lazy, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { WiredRoomControls } from '../wired-room-controls.ts';

const ScreenSetupPanel = lazy(() => import('../screen-setup-panel/screen-setup-panel.tsx'), {
  export: 'ScreenSetupPanel',
});
const ScreenWarning = lazy(() => import('../screen-warning/screen-warning.tsx'), { export: 'ScreenWarning' });
const WiredScreens = lazy(() => import('../wired-screens/wired-screens.tsx'), { export: 'WiredScreens' });

export interface OpenScreensProps {
  readonly preferences: PreferenceControls;
  readonly wiredRoom: WiredRoomControls;
}

export const OpenScreens = (props: OpenScreensProps) => {
  const hasScreens = followSource(props.wiredRoom.state.screens, ({ shown }) => shown.length > 0);
  const isWarning = followSource(props.preferences.preferences, (preferences) => preferences.isWarningAboutScreens);
  const needsWarning = followSource(props.wiredRoom.state.screens, (screens) => screens.needsWarning);
  const setup = followSource(props.wiredRoom.state.screens, (screens) => screens.setup);
  return (
    <>
      <Show when={hasScreens()}>
        <WiredScreens state={props.wiredRoom.state.screens} controls={props.wiredRoom.screens} />
      </Show>
      <Show when={isWarning() && needsWarning()}>
        <ScreenWarning onUnderstand={props.wiredRoom.state.screens.understandWarning} />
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
    </>
  );
};
