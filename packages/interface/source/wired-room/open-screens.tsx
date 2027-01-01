import { createSignal, lazy } from 'solid-js';
import type { ChatField } from '../chat-field.ts';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { PreferenceControls } from '../preference-controls.ts';
import type { WiredRoomControls } from '../wired-room-controls.ts';

const ScreenSetupPanel = lazy(() => import('../screen-setup-panel/screen-setup-panel.tsx'), {
  export: 'ScreenSetupPanel',
});
const ScreenWarning = lazy(() => import('../screen-warning/screen-warning.tsx'), { export: 'ScreenWarning' });
const WiredScreens = lazy(() => import('../wired-screens/wired-screens.tsx'), { export: 'WiredScreens' });

const [isWarningUnderstood, setIsWarningUnderstood] = createSignal(false);

export interface OpenScreensProps {
  readonly chatField: ChatField;
  readonly preferences: PreferenceControls;
  readonly wiredRoom: WiredRoomControls;
}

export const OpenScreens = (props: OpenScreensProps) => {
  const hasScreens = followSource(props.wiredRoom.snapshot.screens, ({ shown }) => shown.length > 0);
  const hasCameraBars = followSource(props.wiredRoom.snapshot.cinematic, ({ rules }) => rules !== undefined);
  const isWarning = followSource(props.preferences.preferences, (preferences) => preferences.isWarningAboutScreens);
  const hasPlayerMade = followSource(props.wiredRoom.snapshot.screens, (screens) => screens.hasPlayerMadeScreens);
  const setup = followSource(props.wiredRoom.snapshot.screens, (screens) => screens.setup);
  return (
    <>
      <LoadedPanel when={hasScreens()}>
        <WiredScreens
          chat={props.chatField}
          snapshot={props.wiredRoom.snapshot.screens}
          hasCameraBars={hasCameraBars()}
          controls={props.wiredRoom.screens}
        />
      </LoadedPanel>
      <LoadedPanel when={isWarning() && hasPlayerMade() && !isWarningUnderstood()}>
        <ScreenWarning onUnderstand={() => setIsWarningUnderstood(true)} />
      </LoadedPanel>
      <LoadedPanel when={setup()}>
        {(opened) => (
          <ScreenSetupPanel
            setup={opened()}
            controls={props.wiredRoom.screens}
            onForgetProblem={props.wiredRoom.screens.forgetProblem}
            onClose={props.wiredRoom.screens.closeSetup}
          />
        )}
      </LoadedPanel>
    </>
  );
};
