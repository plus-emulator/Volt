import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import type { LinkControls } from '../link-controls.ts';
import type { GroupChoice } from './choose-group.ts';
import styles from './group-field.module.css';

interface GroupFieldProps {
  readonly choice: GroupChoice;
  readonly links: LinkControls;
}

const GROUP_ROOMS_LINK = 'navigator/search/group:';

export const GroupField = (props: GroupFieldProps) => {
  const readText = useWindowTexts();
  return (
    <Show
      when={props.choice.group()}
      fallback={
        <div class={`${styles['group']} ${styles['membersOnly']}`}>
          {readText('catalog.guild_selector.members_only')}
          <PushButton onPress={() => props.links.follow(GROUP_ROOMS_LINK)}>
            {readText('catalog.guild_selector.find_groups')}
          </PushButton>
        </div>
      }
    >
      {(group) => (
        <div class={styles['group']}>
          <SelectField
            title={readText('catalog.guild_selector.members_only')}
            isTitleHidden
            options={props.choice.groups().map(({ id, name }) => ({ value: id, title: name }))}
            value={group().id}
            onChange={props.choice.choose}
          />
        </div>
      )}
    </Show>
  );
};
