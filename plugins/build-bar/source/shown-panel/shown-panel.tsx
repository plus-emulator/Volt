import type { PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { BarPanel } from '../bar-panel/bar-panel.tsx';
import type { BarPanelChoice } from '../bar-panel-choice.ts';
import type { BuildProfiles } from '../build-profiles.ts';
import type { ProfileView, SlotView } from '../generated/messages.ts';
import { ProfileList } from '../profile-list/profile-list.tsx';
import type { SlotDescriber } from '../slot-describer.ts';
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

export const ShownPanel = (props: ShownPanelProps) => {
  const { text } = props.hotel;
  const shown = () => props.panels.shown();
  const openedSlot = (): SlotView | undefined =>
    shown()?.name === 'options' ? props.profile.slots.find(({ slot }) => slot === shown()?.slot) : undefined;
  return (
    <>
      <Show when={shown()?.name === 'profiles'}>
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
      <Show when={openedSlot()}>
        {(opened) => (
          <BarPanel
            title={props.describe(opened()).title}
            closeLabel={text('close')}
            place="slot"
            isBelow={props.isBelow}
            onClose={props.panels.close}
          >
            <SlotOptions
              hotel={props.hotel}
              slot={opened()}
              onChange={props.profiles.fillSlot}
              onReplace={() => {
                props.holder.fill(opened().slot);
                props.panels.close();
              }}
              onRemove={() => {
                props.profiles.clearSlot(opened().slot);
                props.panels.close();
              }}
            />
          </BarPanel>
        )}
      </Show>
    </>
  );
};
