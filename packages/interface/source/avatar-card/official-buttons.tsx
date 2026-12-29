import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface OfficialButtonsProps {
  readonly people: PeopleControls;
  readonly target: Avatar;
  readonly isAmbassador: boolean;
}

export const OfficialButtons = (props: OfficialButtonsProps) => {
  const isStaff = followSource(props.people.player, ({ permissions }) => permissions.has('moderation.tool'));
  return (
    <>
      <Show when={props.isAmbassador}>
        <PushButton onPress={() => props.people.safety.commands.warnAsAmbassador(props.target.accountId)}>
          Warn as ambassador
        </PushButton>
      </Show>
      <Show when={isStaff()}>
        <PushButton onPress={() => props.people.staff.commands.inspectPlayer(props.target.accountId)}>
          Inspect
        </PushButton>
      </Show>
    </>
  );
};
