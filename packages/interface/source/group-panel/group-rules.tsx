import type { GroupAccess, GroupManagement } from '@volt/world';
import { For, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import styles from './group-rules.module.css';

type Rules = Pick<GroupManagement, 'access' | 'canMembersDecorate' | 'canAdministratorsInvite'>;

interface GroupRulesProps {
  readonly rules: Rules;
  readonly onChange: (change: Partial<Rules>) => void;
}

const ACCESS_CHOICES: readonly { readonly value: GroupAccess; readonly title: string; readonly help: string }[] = [
  { value: 'open', title: 'Regular', help: 'Anyone can join.' },
  { value: 'request', title: 'Exclusive', help: 'Group Admins can approve membership requests.' },
  { value: 'closed', title: 'Private', help: 'Only invited players can join.' },
];

export const GroupRules = (props: GroupRulesProps) => (
  <>
    <h3 class={styles['heading']}>Group Type</h3>
    <fieldset class={styles['choices']} aria-label="Group Type">
      <For each={ACCESS_CHOICES}>
        {({ help, title, value }) => (
          <label class={styles['choice']}>
            <input
              type="radio"
              name="group-access"
              checked={props.rules.access === value}
              onChange={() => props.onChange({ access: value })}
            />
            <b>{title}</b>
            <span class={styles['help']}>{help}</span>
          </label>
        )}
      </For>
      <Show when={props.rules.access === 'closed'}>
        <CheckField
          title="Admins can invite players"
          isChecked={props.rules.canAdministratorsInvite}
          onChange={(canAdministratorsInvite) => props.onChange({ canAdministratorsInvite })}
        />
      </Show>
    </fieldset>
    <h3 class={styles['heading']}>Group rights</h3>
    <div class={styles['choices']}>
      <CheckField
        title="All group members can decorate the homeroom"
        isChecked={props.rules.canMembersDecorate}
        onChange={(canMembersDecorate) => props.onChange({ canMembersDecorate })}
      />
    </div>
  </>
);
