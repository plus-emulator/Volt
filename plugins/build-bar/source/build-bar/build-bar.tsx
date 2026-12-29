import { type PluginApi, PushButton } from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import { BarGrip } from '../bar-grip/bar-grip.tsx';
import { createBarOffset } from '../bar-grip/bar-offset.ts';
import type { BuildProfiles } from '../build-profiles.ts';
import type { ProfileView } from '../generated/messages.ts';
import { HeightField } from '../height-field/height-field.tsx';
import { ProfileFields } from '../profile-fields/profile-fields.tsx';
import type { HeightChoice } from '../set-height.ts';
import type { SlotHolder } from '../slot-holder.ts';
import { SlotOptions } from '../slot-options/slot-options.tsx';
import { SlotRow } from '../slot-row/slot-row.tsx';
import { createStoredSwitch } from '../stored-switch.ts';
import styles from './build-bar.module.css';

interface BuildBarProps {
  readonly hotel: PluginApi;
  readonly profile: ProfileView;
  readonly profiles: BuildProfiles;
  readonly height: HeightChoice;
  readonly holder: SlotHolder;
}

export const BuildBar = (props: BuildBarProps) => {
  const { storage, text } = props.hotel;
  const barOffset = createBarOffset(storage);
  const slotRow = createStoredSwitch(storage, 'hasSlots');
  const [optionsSlot, setOptionsSlot] = createSignal<number>();
  const shownSlot = () => props.profile.slots.find(({ slot }) => slot === optionsSlot());

  return (
    <section
      class={styles['bar']}
      aria-label={text('title')}
      style={{ '--drag-x': `${barOffset.offset().x}px`, '--drag-y': `${barOffset.offset().y}px` }}
    >
      <Show when={slotRow.isOn() && shownSlot()}>
        {(slot) => (
          <SlotOptions
            hotel={props.hotel}
            slot={slot()}
            onChange={props.profiles.fillSlot}
            onReplace={() => props.holder.fill(slot().slot)}
            onRemove={() => props.profiles.clearSlot(slot().slot)}
            onClose={() => setOptionsSlot(undefined)}
          />
        )}
      </Show>
      <div class={styles['fields']}>
        <BarGrip offset={barOffset} title={text('move')} />
        <ProfileFields hotel={props.hotel} profiles={props.profiles} />
        <PushButton label={text(slotRow.isOn() ? 'minimise' : 'expand')} onPress={slotRow.toggle}>
          {slotRow.isOn() ? '▾' : '▴'}
        </PushButton>
      </div>
      <Show when={slotRow.isOn()}>
        <SlotRow hotel={props.hotel} slots={props.profile.slots} holder={props.holder} onOpenOptions={setOptionsSlot} />
        <div class={styles['fields']}>
          <HeightField height={props.height} title={text('height')} />
          <Show when={props.holder.heldSlot()}>
            {(held) => <PushButton onPress={() => setOptionsSlot(held().slot)}>{text('options')}</PushButton>}
          </Show>
        </div>
      </Show>
    </section>
  );
};
