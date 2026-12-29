import { onCleanup, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { RoomBrowser } from './room-browser.tsx';
import { RoomCreator } from './room-creator.tsx';

interface NavigatorPanelProps {
  readonly controls: NavigatorControls;
  readonly onClose: () => void;
}

export const NavigatorPanel = (props: NavigatorPanelProps) => {
  const { navigator } = props.controls;
  const isCreating = followSource(navigator, (source) => source.isCreating);
  onCleanup(navigator.stopCreating);
  return (
    <Panel title={isCreating() ? 'Create a room' : 'Rooms'} onClose={props.onClose}>
      <Show when={isCreating()} fallback={<RoomBrowser controls={props.controls} onCreate={navigator.startCreating} />}>
        <RoomCreator controls={props.controls} onCancel={navigator.stopCreating} />
      </Show>
    </Panel>
  );
};
