import type { GroupInvitationPolicy } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';

interface InvitationPolicyFieldProps {
  readonly controls: GroupControls;
}

const POLICY_OPTIONS: readonly SelectOption<GroupInvitationPolicy>[] = [
  { value: 'friends', title: 'All my friends' },
  { value: 'relationships', title: 'Friends with a heart, smile or skull' },
  { value: 'nobody', title: 'Nobody' },
];

export const InvitationPolicyField = (props: InvitationPolicyFieldProps) => {
  const policy = followSource(props.controls.groups, (groups) => groups.invitationPolicy);
  onSettled(props.controls.members.requestInvitationPolicy);
  return (
    <Show when={policy()}>
      {(chosen) => (
        <SelectField
          title="Who may invite me to groups"
          options={POLICY_OPTIONS}
          value={chosen()}
          onChange={props.controls.members.changeInvitationPolicy}
        />
      )}
    </Show>
  );
};
