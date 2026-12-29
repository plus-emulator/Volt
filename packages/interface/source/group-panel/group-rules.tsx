import type { GroupAccess, GroupManagement } from '@volt/world';
import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';

type Rules = Pick<GroupManagement, 'access' | 'canMembersDecorate' | 'canAdministratorsInvite'>;

interface GroupRulesProps {
  readonly rules: Rules;
  readonly onChange: (change: Partial<Rules>) => void;
}

const ACCESS_OPTIONS: readonly SelectOption<GroupAccess>[] = [
  { value: 'open', title: 'Everyone' },
  { value: 'request', title: 'Players with permission' },
  { value: 'closed', title: 'Only invited players' },
];

export const GroupRules = (props: GroupRulesProps) => (
  <>
    <SelectField
      title="Who can join"
      options={ACCESS_OPTIONS}
      value={props.rules.access}
      onChange={(access) => props.onChange({ access })}
    />
    <CheckField
      title="Members can decorate the group room"
      isChecked={props.rules.canMembersDecorate}
      onChange={(canMembersDecorate) => props.onChange({ canMembersDecorate })}
    />
    <Show when={props.rules.access === 'closed'}>
      <CheckField
        title="Administrators can invite players"
        isChecked={props.rules.canAdministratorsInvite}
        onChange={(canAdministratorsInvite) => props.onChange({ canAdministratorsInvite })}
      />
    </Show>
  </>
);
