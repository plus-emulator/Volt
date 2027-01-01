import type { PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { BarPanel } from '../bar-panel/bar-panel.tsx';
import type { BarPanelChoice } from '../bar-panel-choice.ts';
import type { BuildProfiles } from '../build-profiles.ts';
import type { ProfileView, SlotView } from '../generated/messages.ts';
import { ProfileList } from '../profile-list/profile-list.tsx';
import { FurniturePicker } from '../furniture-picker/furniture-picker.tsx';
import type { SlotDescriber } from '../slot-describer.ts';
import { createSlot } from '../slot-furniture.ts';
import type { SlotHolder } from '../slot-holder.ts';
import { SlotOptions } from '../slot-options/slot-options.tsx';

interface ShownPanelProps {
  readonly hotel: PluginApi;
  readonly profile: ProfileView;
  readonly profiles: BuildProfiles;
  readonly holder: SlotHolder;
  readonly panels: BarPanelChoice;
  readonly describe: SlotDescriber;
  readonly isBelow: boolean;
}

const OptionsPanel = (props: ShownPanelProps) => {
  const openedSlot = (): SlotView | undefined => {
    const shown = props.panels.shown();
    return shown?.name === 'options' ? props.profile.slots.find(({ slot }) => slot === shown.slot) : undefined;
  };
  return (
    <Show when={openedSlot()}>
      {(opened) => (
        <BarPanel
          title={props.describe(opened()).title}
          closeLabel={props.hotel.text('close')}
          place="slot"
          isBelow={props.isBelow}
          onClose={props.panels.close}
        >
          <SlotOptions
            hotel={props.hotel}
            slot={opened()}
            onChange={props.profiles.fillSlot}
            onReplace={() => props.holder.fill(opened().slot)}
            onRemove={() => {
              props.profiles.clearSlot(opened().slot);
              props.panels.close();
            }}
          />
        </BarPanel>
      )}
    </Show>
  );
};

const PickerPanel = (props: ShownPanelProps) => {
  const { text } = props.hotel;
  return (
    <BarPanel
      title={text('pick')}
      closeLabel={text('close')}
      place="slot"
      isWide
      isBelow={props.isBelow}
      onClose={props.panels.close}
    >
      <FurniturePicker
        hotel={props.hotel}
        describe={props.describe}
        onPick={(furniture) => {
          const slot = props.panels.shown()?.slot;
          props.panels.close();
          if (slot !== undefined) props.profiles.fillSlot(createSlot(slot, furniture));
        }}
      />
    </BarPanel>
  );
};

export const ShownPanel = (props: ShownPanelProps) => {
  const { text } = props.hotel;
  const shownName = () => props.panels.shown()?.name;
  return (
    <>
      <Show when={shownName() === 'profiles'}>
        <BarPanel
          title={text('profiles')}
          closeLabel={text('close')}
          place="bar"
          isBelow={props.isBelow}
          onClose={props.panels.close}
        >
          <ProfileList hotel={props.hotel} profiles={props.profiles} panels={props.panels} describe={props.describe} />
        </BarPanel>
      </Show>
      <OptionsPanel {...props} />
      <Show when={shownName() === 'picker'}>
        <PickerPanel {...props} />
      </Show>
    </>
  );
};
