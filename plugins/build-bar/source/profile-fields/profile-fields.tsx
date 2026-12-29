import { type PluginApi, PushButton, SelectField } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { BuildProfiles } from '../build-profiles.ts';
import { createProfileCommands } from './create-profile-commands.ts';
import styles from './profile-fields.module.css';

interface ProfileFieldsProps {
  readonly hotel: PluginApi;
  readonly profiles: BuildProfiles;
}

export const ProfileFields = (props: ProfileFieldsProps) => {
  const { text } = props.hotel;
  const { bar, select } = props.profiles;
  const { add, remove, rename } = createProfileCommands(props.hotel, props.profiles);
  return (
    <>
      <div class={styles['choice']}>
        <SelectField
          title={text('profile')}
          isTitleHidden
          options={bar().profiles.map(({ id, name }) => ({ value: id, title: name }))}
          value={bar().active}
          onChange={select}
        />
      </div>
      <PushButton label={text('rename')} onPress={() => void rename()}>
        ✎
      </PushButton>
      <Show when={bar().profiles.length < bar().mostProfiles}>
        <PushButton label={text('add')} onPress={() => void add()}>
          +
        </PushButton>
      </Show>
      <Show when={bar().profiles.length > 1}>
        <PushButton label={text('delete')} onPress={() => void remove()}>
          ×
        </PushButton>
      </Show>
    </>
  );
};
