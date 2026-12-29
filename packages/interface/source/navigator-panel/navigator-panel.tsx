import { createSignal, Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { RoomBrowser } from './room-browser.tsx';
import { RoomCreator } from './room-creator.tsx';

interface NavigatorPanelProps {
  readonly controls: NavigatorControls;
  readonly onClose: () => void;
}

export const NavigatorPanel = (props: NavigatorPanelProps) => {
  const [isCreating, setIsCreating] = createSignal(false);
  return (
    <Panel title={isCreating() ? 'Create a room' : 'Rooms'} onClose={props.onClose}>
      <Show
        when={isCreating()}
        fallback={<RoomBrowser controls={props.controls} onCreate={() => setIsCreating(true)} />}
      >
        <RoomCreator controls={props.controls} onCancel={() => setIsCreating(false)} />
      </Show>
    </Panel>
  );
};
