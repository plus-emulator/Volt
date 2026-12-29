import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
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
  const hasScreens = followSource(props.wiredRoom.snapshot.screens, ({ shown }) => shown.length > 0);
  const isWarning = followSource(props.preferences.preferences, (preferences) => preferences.isWarningAboutScreens);
  const isWarningNeeded = followSource(props.wiredRoom.snapshot.screens, (screens) => screens.isWarningNeeded);
  const setup = followSource(props.wiredRoom.snapshot.screens, (screens) => screens.setup);
  return (
    <>
      <LoadedPanel when={hasScreens()}>
        <WiredScreens snapshot={props.wiredRoom.snapshot.screens} controls={props.wiredRoom.screens} />
      </LoadedPanel>
      <LoadedPanel when={isWarning() && isWarningNeeded()}>
        <ScreenWarning onUnderstand={props.wiredRoom.snapshot.screens.understandWarning} />
      </LoadedPanel>
      <LoadedPanel when={setup()}>
        {(opened) => (
          <ScreenSetupPanel
            setup={opened()}
            controls={props.wiredRoom.screens}
            onClose={props.wiredRoom.snapshot.screens.closeSetup}
          />
        )}
      </LoadedPanel>
    </>
  );
};
