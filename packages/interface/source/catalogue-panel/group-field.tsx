import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import type { GroupChoice } from './choose-group.ts';

interface GroupFieldProps {
  readonly choice: GroupChoice;
}

export const GroupField = (props: GroupFieldProps) => (
  <Show
    when={props.choice.group()}
    fallback={<PushButton onPress={props.choice.found}>Found a group to buy this</PushButton>}
  >
    {(group) => (
      <SelectField
        title="For group"
        options={props.choice.groups().map(({ id, name }) => ({ value: id, title: name }))}
        value={group().id}
        onChange={props.choice.choose}
      />
    )}
  </Show>
);
