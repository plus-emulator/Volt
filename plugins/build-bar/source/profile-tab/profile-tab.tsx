import type { PluginApi } from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import { BarButton } from '../bar-button/bar-button.tsx';
import type { BarPanelChoice } from '../bar-panel-choice.ts';
import type { BuildProfiles } from '../build-profiles.ts';
import { createProfileCommands } from '../create-profile-commands.ts';
import { NameField } from '../name-field/name-field.tsx';
import styles from './profile-tab.module.css';

interface ProfileTabProps {
  readonly hotel: PluginApi;
  readonly profiles: BuildProfiles;
  readonly panels: BarPanelChoice;
}

const ProfileSteps = (props: Pick<ProfileTabProps, 'hotel' | 'profiles'>) => {
  const { bar, step } = props.profiles;
  const position = (): number => bar().profiles.findIndex(({ id }) => id === bar().active) + 1;
  return (
    <>
      <BarButton label={props.hotel.text('previous')} mark="left" onPress={() => step(-1)} />
      <span class={styles['count']}>{`${position()}/${bar().profiles.length}`}</span>
      <BarButton label={props.hotel.text('following')} mark="right" onPress={() => step(1)} />
    </>
  );
};

export const ProfileTab = (props: ProfileTabProps) => {
  const { text } = props.hotel;
  const { active, bar } = props.profiles;
  const { add, rename } = createProfileCommands(props.hotel, props.profiles);
  const [editedName, setEditedName] = createSignal<string>();
  const isListShown = (): boolean => props.panels.shown()?.name === 'profiles';
  const shownName = (): string => active()?.name ?? '';

  const finish = async (typedName: string): Promise<void> => {
    setEditedName(undefined);
    if (!(await rename(typedName))) setEditedName(typedName);
  };
  const addAndName = async (): Promise<void> => {
    if (await add()) setEditedName(shownName());
  };

  return (
    <div class={styles['tab']}>
      <Show
        when={editedName() !== undefined}
        fallback={
          <button
            class={styles['name']}
            type="button"
            title={text('profiles')}
            aria-expanded={isListShown() ? 'true' : 'false'}
            onClick={() => (isListShown() ? props.panels.close() : props.panels.show({ name: 'profiles' }))}
          >
            <span class={styles['text']}>{shownName()}</span>
          </button>
        }
      >
        <NameField
          label={text('rename')}
          startText={editedName() ?? ''}
          keptText={shownName()}
          longestText={bar().longestName}
          onFinish={(typedName) => void finish(typedName)}
        />
      </Show>
      <BarButton label={text('rename')} mark="pencil" onPress={() => setEditedName(shownName())} />
      <Show when={bar().profiles.length > 1}>
        <ProfileSteps hotel={props.hotel} profiles={props.profiles} />
      </Show>
      <Show when={bar().profiles.length < bar().mostProfiles}>
        <BarButton label={text('add')} mark="plus" onPress={() => void addAndName()} />
      </Show>
    </div>
  );
};
