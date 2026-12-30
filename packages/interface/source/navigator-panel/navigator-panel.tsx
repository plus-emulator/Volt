import type { NavigatorWindow } from '@volt/world';
import { Match, onCleanup, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { RemoteSettings } from '../room-panel/remote-settings.tsx';
import styles from './navigator-panel.module.css';
import { RoomCreator } from './room-creator.tsx';
import { RoomSearch } from './room-search.tsx';

interface NavigatorPanelProps {
  readonly controls: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly onClose: () => void;
}

const LEAST_HEIGHT = 500;
const HAS_PLACE = matchMedia('(width >= 60rem) and (height >= 30rem) and (not (pointer: coarse))');

const describeRules = ({ height, x, y }: NavigatorWindow): WindowRules => ({
  place: [x, y],
  size: ['auto', Math.max(LEAST_HEIGHT, Math.min(height, innerHeight))],
  resize: { height: [LEAST_HEIGHT] },
  isKeptInside: true,
});

export const NavigatorPanel = (props: NavigatorPanelProps) => {
  loadPanelArt('navigator');
  const { choices, navigator } = props.controls;
  const searchRules = describeRules(navigator.window);
  const isCreating = followSource(navigator, (source) => source.isCreating);
  const editedRoom = followSource(navigator, (source) => source.editedRoom);
  const stopEditing = (): void => navigator.edit(undefined);
  const title = () => (isCreating() ? 'Create a room' : (editedRoom()?.name ?? 'Navigator'));
  const isSearching = () => !isCreating() && !editedRoom();
  const rememberPlace = ({ currentTarget }: PointerEvent & { readonly currentTarget: Element }): void => {
    const box = currentTarget.firstElementChild?.getBoundingClientRect();
    if (!box || !HAS_PLACE.matches || !isSearching()) return;
    const { window } = navigator;
    const place = { x: Math.round(box.x), y: Math.round(box.y), height: Math.round(box.height) };
    const isSamePlace = place.x === window.x && place.y === window.y && place.height === window.height;
    if (!isSamePlace) choices.rememberWindow({ ...window, ...place });
  };
  onCleanup(navigator.stopCreating);
  onCleanup(stopEditing);
  return (
    <div class={styles['place']} onPointerUp={rememberPlace}>
      <Panel
        title={title()}
        rules={isSearching() ? searchRules : undefined}
        onHelp={props.controls.openHelp}
        onClose={props.onClose}
      >
        <Switch
          fallback={
            <RoomSearch controls={props.controls} onCreate={props.controls.startCreating} onClose={props.onClose} />
          }
        >
          <Match when={isCreating()}>
            <RoomCreator controls={props.controls} onCancel={navigator.stopCreating} />
          </Match>
          <Match when={editedRoom()}>
            {(listing) => (
              <RemoteSettings
                listing={listing()}
                navigation={props.controls}
                controls={props.ownership}
                onClose={stopEditing}
              />
            )}
          </Match>
        </Switch>
      </Panel>
    </div>
  );
};
