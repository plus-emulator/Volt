import type { PluginApi } from '@volt/plugin-api';
import { Loading, Show } from 'solid-js';
import { BarButton } from '../bar-button/bar-button.tsx';
import { BarGrip } from '../bar-grip/bar-grip.tsx';
import { createBarOffset } from '../bar-grip/bar-offset.ts';
import type { BarPanelChoice } from '../bar-panel-choice.ts';
import type { BuildProfiles } from '../build-profiles.ts';
import type { ProfileView } from '../generated/messages.ts';
import { HeldHint } from '../held-hint/held-hint.tsx';
import { HeightField } from '../height-field/height-field.tsx';
import { ProfileTab } from '../profile-tab/profile-tab.tsx';
import type { HeightChoice } from '../set-height.ts';
import { ShownPanel } from '../shown-panel/shown-panel.tsx';
import { createSlotDescriber } from '../slot-describer.ts';
import type { SlotHolder } from '../slot-holder.ts';
import { SlotRow } from '../slot-row/slot-row.tsx';
import { createStoredSwitch } from '../stored-switch.ts';
import styles from './build-bar.module.css';

interface BuildBarProps {
  readonly hotel: PluginApi;
  readonly profile: ProfileView;
  readonly profiles: BuildProfiles;
  readonly height: HeightChoice;
  readonly holder: SlotHolder;
  readonly panels: BarPanelChoice;
}

export const BuildBar = (props: BuildBarProps) => {
  const { storage, text } = props.hotel;
  const barOffset = createBarOffset(storage);
  const slotRow = createStoredSwitch(storage, 'hasSlots');
  const describe = createSlotDescriber(props.hotel);

  return (
    <section
      class={styles['bar']}
      aria-label={text('title')}
      data-holding={props.holder.heldSlot() ? '' : undefined}
      style={{ '--drag-x': `${barOffset.offset().x}px`, '--drag-y': `${barOffset.offset().y}px` }}
    >
      <Loading>
        <HeldHint {...props} describe={describe} />
        <ShownPanel {...props} describe={describe} isBelow={barOffset.isHigh()} />
      </Loading>
      <ProfileTab hotel={props.hotel} profiles={props.profiles} panels={props.panels} />
      <div class={styles['body']}>
        <BarGrip offset={barOffset} title={text('move')} />
        <BarButton
          label={text(slotRow.isOn() ? 'minimise' : 'expand')}
          mark={slotRow.isOn() ? 'minus' : 'plus'}
          isExpanded={slotRow.isOn()}
          onPress={() => {
            props.panels.close();
            slotRow.toggle();
          }}
        />
        <Show when={slotRow.isOn()}>
          <SlotRow
            hotel={props.hotel}
            slots={props.profile.slots}
            holder={props.holder}
            describe={describe}
            openedSlot={props.panels.shown()?.slot}
            onOpenOptions={(slot) => props.panels.show({ name: 'options', slot })}
          />
          <HeightField height={props.height} text={text} />
        </Show>
      </div>
    </section>
  );
};
