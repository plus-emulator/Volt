import type { GroupAccess, GroupManagement } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import type { GroupWord } from '../group-words/group-words.ts';
import windowStyles from '../group-form/group-window.module.css';
import styles from './group-rules.module.css';

type Rules = Pick<GroupManagement, 'access' | 'canMembersDecorate' | 'canAdministratorsInvite'>;

interface GroupRulesProps {
  readonly rules: Rules;
  readonly word: GroupWord;
  readonly locateImage: (path: string) => string;
  readonly onChange: (change: Partial<Rules>) => void;
}

const ACCESS_CHOICES: readonly {
  readonly value: GroupAccess;
  readonly key: string;
  readonly title: string;
  readonly help: string;
}[] = [
  { value: 'open', key: 'regular', title: 'Regular', help: 'Anyone can join.' },
  { value: 'request', key: 'exclusive', title: 'Exclusive', help: 'Group Admins can approve membership requests.' },
  { value: 'closed', key: 'private', title: 'Private', help: 'No members accepted at the moment.' },
];

const GroupTypeBox = (props: GroupRulesProps) => (
  <>
    <h3 class={[styles['caption'], styles['typeCaption']]}>
      {props.word('group.edit.settings.type.caption', 'Group Type')}
    </h3>
    <fieldset
      class={[styles['box'], styles['types']]}
      aria-label={props.word('group.edit.settings.type.caption', 'Group Type')}
    >
      <span class={windowStyles['slot']} />
      <For each={ACCESS_CHOICES}>
        {({ help, key, title, value }, index) => (
          <label class={styles['choice']}>
            <input
              type="radio"
              name="group-access"
              checked={props.rules.access === value}
              onChange={() => props.onChange({ access: value })}
            />
            <b>{props.word(`group.edit.settings.type.${key}.label`, title)}</b>
            <img src={props.locateImage(`guilds/grouptype_icon_${index()}.png`)} alt="" />
            <span>{props.word(`group.edit.settings.type.${key}.help`, help)}</span>
          </label>
        )}
      </For>
    </fieldset>
  </>
);

export const GroupRules = (props: GroupRulesProps) => (
  <>
    <GroupTypeBox {...props} />
    <h3 class={[styles['caption'], styles['invitationCaption']]}>
      {props.word('group.edit.settings.invitations.caption', 'Invitations')}
    </h3>
    <div class={[styles['box'], styles['invitations']]}>
      <span class={windowStyles['slot']} />
      <CheckField
        title={props.word('group.edit.settings.invitations.allow_private', 'Admins can invite players')}
        isChecked={props.rules.canAdministratorsInvite}
        onChange={(canAdministratorsInvite) => props.onChange({ canAdministratorsInvite })}
      />
    </div>
    <h3 class={[styles['caption'], styles['rightsCaption']]}>
      {props.word('group.edit.settings.rights.caption', 'Group rights')}
    </h3>
    <div class={[styles['box'], styles['rights']]}>
      <span class={windowStyles['slot']} />
      <CheckField
        title={props.word('group.edit.settings.rights.members.label', 'Members')}
        isChecked={props.rules.canMembersDecorate}
        onChange={(canMembersDecorate) => props.onChange({ canMembersDecorate })}
      />
      <p class={styles['help']}>
        {props.word(
          'group.edit.settings.rights.members.help',
          'All Group members can decorate. If unchecked only Admins and room owner can decorate.',
        )}
      </p>
    </div>
  </>
);
