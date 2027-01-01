import { Show } from 'solid-js';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import { ProgressCount } from '../progress-count/progress-count.tsx';
import { AllowedCamera } from './allowed-camera.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { HomeButton } from './home-button.tsx';
import type { HotelToolbarProps } from './hotel-toolbar.tsx';
import { MenuEntry } from './menu-entry.tsx';
import { StaffButton } from './staff-button.tsx';
import { WiredButton } from './wired-button.tsx';

export const MovedButtons = (props: HotelToolbarProps) => {
  const isInRoom = () => props.visit.phase === 'inside';
  return (
    <>
      <HomeButton {...props} button={IconChoice} caption="label" />
      <Show when={isInRoom()}>
        <MenuEntry icon="progress" titleKey="toolbar.icon.label.progression" onPress={() => props.onToggle('progress')}>
          <ProgressCount progress={props.controls.progress.progress} />
        </MenuEntry>
      </Show>
      <MenuEntry icon="snowstorm" titleKey="toolbar.icon.label.games" onPress={() => props.onToggle('snowstorm')} />
      <MenuEntry icon="warehouse" titleKey="toolbar.icon.label.builder" onPress={() => props.onToggle('warehouse')} />
      <WiredButton {...props} button={IconChoice} />
      <AllowedCamera controls={props.controls} visit={props.visit}>
        <MenuEntry icon="camera" titleKey="camera.interface.title" onPress={() => props.onToggle('camera')} />
      </AllowedCamera>
      <MenuEntry icon="find-friends" titleKey="friend.bar.search.title" onPress={props.onFindFriends} />
      <StaffButton controls={props.controls} button={IconChoice} />
      <ContributedButtons button={IconChoice} buttons={props.controls.contributions.toolbarButtons} />
    </>
  );
};
