import type { PluginApi } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import { BarButton } from '../bar-button/bar-button.tsx';
import type { BarPanelChoice } from '../bar-panel-choice.ts';
import type { BuildProfiles } from '../build-profiles.ts';
import { createProfileCommands } from '../create-profile-commands.ts';
import type { SlotDescriber } from '../slot-describer.ts';
import styles from './profile-list.module.css';

interface ProfileListProps {
  readonly hotel: PluginApi;
  readonly profiles: BuildProfiles;
  readonly panels: BarPanelChoice;
  readonly describe: SlotDescriber;
}

const SHOWN_ICONS = 5;

export const ProfileList = (props: ProfileListProps) => {
  const { bar, select } = props.profiles;
  const { remove } = createProfileCommands(props.hotel, props.profiles);
  return (
    <For each={bar().profiles}>
      {(profile) => (
        <div class={styles['row']} data-chosen={profile.id === bar().active ? '' : undefined}>
          <button
            class={styles['choice']}
            type="button"
            onClick={() => {
              props.panels.close();
              select(profile.id);
            }}
          >
            <span class={styles['name']}>{profile.name}</span>
            <span class={styles['icons']}>
              <For each={profile.slots.slice(0, SHOWN_ICONS)}>
                {(slot) => <img class={styles['icon']} src={props.describe(slot).iconUrl} alt="" draggable={false} />}
              </For>
            </span>
          </button>
          <Show when={bar().profiles.length > 1}>
            <BarButton
              label={props.hotel.text('delete', { name: profile.name })}
              mark="cross"
              onPress={() => void remove(profile)}
            />
          </Show>
        </div>
      )}
    </For>
  );
};
