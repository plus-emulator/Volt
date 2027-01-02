import type { RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { InterfacePart } from '../interface-part/interface-part.tsx';
import { IS_PHONE } from '../is-phone.ts';
import { PressedFilter } from '../toolbar/pressed-filter.tsx';
import { Toolbar } from '../toolbar/toolbar.tsx';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import { AllowedCamera } from './allowed-camera.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { InventoryButton } from './inventory-button.tsx';
import { OwnMenu } from './own-menu.tsx';
import { PanelButton } from './panel-button.tsx';
import type { ToolbarToggles } from '../panel-names.ts';
import { PhoneToolbar } from './phone-toolbar.tsx';
import { RoomPanelButtons } from './room-panel-buttons.tsx';
import { StaffButton } from './staff-button.tsx';
import { ToolbarFriends } from './toolbar-friends.tsx';
import { TravelButtons } from './travel-buttons.tsx';
import { WiredButton } from './wired-button.tsx';

export interface HotelToolbarProps extends ToolbarToggles {
  readonly controls: HotelControls;
  readonly isShopWaiting: boolean;
  readonly visit: RoomVisit;
  readonly onFindFriends: () => void;
}

const WideToolbar = (props: HotelToolbarProps) => {
  const isInRoom = () => props.visit.phase === 'inside';
  return (
    <Toolbar
      foldedStart={<TravelButtons {...props} />}
      foldedEnd={<StaffButton controls={props.controls} button={ToolbarButton} />}
      end={<ToolbarFriends {...props} />}
    >
      <PanelButton name="snowstorm" iconAt={[10, 3]} titleKey="toolbar.icon.label.games" toggles={props} />
      <PanelButton
        name="catalogue"
        iconAt={[4, 1]}
        titleKey="toolbar.icon.label.catalogue"
        isWaiting={props.isShopWaiting}
        toggles={props}
      />
      <PanelButton name="warehouse" iconAt={[6, 3]} titleKey="toolbar.icon.label.builder" toggles={props} />
      <InventoryButton {...props} />
      <OwnMenu {...props} isInRoom={isInRoom()} />
      <WiredButton {...props} button={ToolbarButton} />
      <AllowedCamera controls={props.controls} visit={props.visit}>
        <PanelButton name="camera" iconAt={[3, 0]} titleKey="camera.interface.title" toggles={props} />
      </AllowedCamera>
      <ContributedButtons button={ToolbarButton} buttons={props.controls.contributions.toolbarButtons} />
    </Toolbar>
  );
};

export const HotelToolbar = (props: HotelToolbarProps) => (
  <>
    <PressedFilter />
    <Show when={props.visit.phase === 'inside'}>
      <InterfacePart name="room-tools">
        <RoomPanelButtons {...props} />
      </InterfacePart>
    </Show>
    <InterfacePart name="toolbar">
      <Show when={IS_PHONE} fallback={<WideToolbar {...props} />}>
        <PhoneToolbar {...props} />
      </Show>
    </InterfacePart>
  </>
);
