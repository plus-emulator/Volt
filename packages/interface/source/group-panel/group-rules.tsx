import type { GroupAccess, GroupManagement } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import windowStyles from '../group-form/group-window.module.css';
import styles from './group-rules.module.css';

type Rules = Pick<GroupManagement, 'access' | 'canMembersDecorate' | 'canAdministratorsInvite'>;

interface GroupRulesProps {
  readonly rules: Rules;
  readonly locateImage: (path: string) => string;
  readonly onChange: (change: Partial<Rules>) => void;
}

const ACCESS_CHOICES: readonly {
  readonly value: GroupAccess;
  readonly key: 'regular' | 'exclusive' | 'private';
}[] = [
  { value: 'open', key: 'regular' },
  { value: 'request', key: 'exclusive' },
  { value: 'closed', key: 'private' },
];

const GroupAccessBox = (props: GroupRulesProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <h3 class={[styles['caption'], styles['accessCaption']]}>{readText('group.edit.settings.type.caption')}</h3>
      <fieldset class={[styles['box'], styles['access']]} aria-label={readText('group.edit.settings.type.caption')}>
        <span class={windowStyles['slot']} />
        <For each={ACCESS_CHOICES}>
          {({ key, value }, index) => (
            <label class={styles['choice']}>
              <input
                type="radio"
                name="group-access"
                checked={props.rules.access === value}
                onChange={() => props.onChange({ access: value })}
              />
              <b>{readText(`group.edit.settings.type.${key}.label`)}</b>
              <img src={props.locateImage(`guilds/grouptype_icon_${index()}.png`)} alt="" />
              <span>{readText(`group.edit.settings.type.${key}.help`)}</span>
            </label>
          )}
        </For>
      </fieldset>
    </>
  );
};

export const GroupRules = (props: GroupRulesProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <GroupAccessBox {...props} />
      <h3 class={[styles['caption'], styles['invitationCaption']]}>
        {readText('group.edit.settings.invitations.caption')}
      </h3>
      <div class={[styles['box'], styles['invitations']]}>
        <span class={windowStyles['slot']} />
        <CheckField
          title={readText('group.edit.settings.invitations.allow_private')}
          isChecked={props.rules.canAdministratorsInvite}
          onChange={(canAdministratorsInvite) => props.onChange({ canAdministratorsInvite })}
        />
      </div>
      <h3 class={[styles['caption'], styles['rightsCaption']]}>{readText('group.edit.settings.rights.caption')}</h3>
      <div class={[styles['box'], styles['rights']]}>
        <span class={windowStyles['slot']} />
        <CheckField
          title={readText('group.edit.settings.rights.members.label')}
          isChecked={props.rules.canMembersDecorate}
          onChange={(canMembersDecorate) => props.onChange({ canMembersDecorate })}
        />
        <p class={styles['help']}>{readText('group.edit.settings.rights.members.help')}</p>
      </div>
    </>
  );
};
