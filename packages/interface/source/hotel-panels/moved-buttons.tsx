import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import { ProgressCount } from '../progress-count/progress-count.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { HomeButton } from './home-button.tsx';
import type { HotelToolbarProps } from './hotel-toolbar.tsx';
import type { PanelName } from './panel-names.ts';
import { StaffButton } from './staff-button.tsx';
import { WiredButton } from './wired-button.tsx';

export const MovedButtons = (props: HotelToolbarProps) => {
  const isInRoom = () => props.visit.phase === 'inside';
  const PanelChoice = (panel: { readonly name: PanelName; readonly title: string }) => (
    <IconChoice
      icon={<ArtIcon name={panel.name} title="" />}
      title={panel.title}
      onPress={() => props.onToggle(panel.name)}
    />
  );
  return (
    <>
      <HomeButton {...props} button={IconChoice} />
      <Show when={isInRoom()}>
        <IconChoice
          icon={<ArtIcon name="progress" title="" />}
          title="Progression"
          onPress={() => props.onToggle('progress')}
        >
          <ProgressCount progress={props.progress.progress} />
        </IconChoice>
      </Show>
      <PanelChoice name="snowstorm" title="Games" />
      <PanelChoice name="warehouse" title="BC Warehouse" />
      <WiredButton {...props} button={IconChoice} />
      <Show when={isInRoom()}>
        <PanelChoice name="camera" title="Habbo Camera" />
      </Show>
      <IconChoice
        icon={<ArtIcon name="find-friends" title="" />}
        title="Search friends"
        onPress={props.onFindFriends}
      />
      <StaffButton player={props.player} staff={props.staff} button={IconChoice} />
      <ContributedButtons button={IconChoice} buttons={props.contributions.toolbarButtons} />
    </>
  );
};
