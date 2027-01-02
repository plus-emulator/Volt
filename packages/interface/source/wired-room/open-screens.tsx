import { createSignal, lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';

const ScreenSetupPanel = lazy(() => import('../screen-setup-panel/screen-setup-panel.tsx'), {
  export: 'ScreenSetupPanel',
});
const ScreenWarning = lazy(() => import('../screen-warning/screen-warning.tsx'), { export: 'ScreenWarning' });
const WiredScreens = lazy(() => import('../wired-screens/wired-screens.tsx'), { export: 'WiredScreens' });

const [isWarningUnderstood, setIsWarningUnderstood] = createSignal(false);

interface OpenScreensProps {
  readonly controls: Pick<HotelControls, 'chatField' | 'preferences' | 'wiredRoom'>;
}

export const OpenScreens = (props: OpenScreensProps) => {
  const hasScreens = followSource(props.controls.wiredRoom.snapshot.screens, ({ shown }) => shown.length > 0);
  const hasCameraBars = followSource(props.controls.wiredRoom.snapshot.cinematic, ({ rules }) => rules !== undefined);
  const isWarning = followSource(
    props.controls.preferences.preferences,
    (preferences) => preferences.isWarningAboutScreens,
  );
  const hasPlayerMade = followSource(
    props.controls.wiredRoom.snapshot.screens,
    (screens) => screens.hasPlayerMadeScreens,
  );
  const setup = followSource(props.controls.wiredRoom.snapshot.screens, (screens) => screens.setup);
  return (
    <>
      <LoadedPanel when={hasScreens()}>
        <WiredScreens
          chat={props.controls.chatField}
          preferences={props.controls.preferences.preferences}
          snapshot={props.controls.wiredRoom.snapshot.screens}
          hasCameraBars={hasCameraBars()}
          controls={props.controls.wiredRoom.screens}
        />
      </LoadedPanel>
      <LoadedPanel when={isWarning() && hasPlayerMade() && !isWarningUnderstood()}>
        <ScreenWarning onUnderstand={() => setIsWarningUnderstood(true)} />
      </LoadedPanel>
      <LoadedPanel when={setup()}>
        {(opened) => (
          <ScreenSetupPanel
            setup={opened()}
            controls={props.controls.wiredRoom.screens}
            onForgetProblem={props.controls.wiredRoom.screens.forgetProblem}
            onClose={props.controls.wiredRoom.screens.closeSetup}
          />
        )}
      </LoadedPanel>
    </>
  );
};
