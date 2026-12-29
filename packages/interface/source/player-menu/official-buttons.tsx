import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface OfficialButtonsProps {
  readonly people: Pick<PeopleControls, 'player' | 'safety' | 'staff'>;
  readonly accountId: number;
}

export const OfficialButtons = (props: OfficialButtonsProps) => {
  const { player, safety, staff } = props.people;
  const isAmbassador = followSource(player, ({ permissions }) => permissions.has('ambassador'));
  const isStaff = followSource(player, ({ permissions }) => permissions.has('moderation.tool'));
  return (
    <>
      <Show when={isAmbassador()}>
        <PushButton onPress={() => safety.commands.warnAsAmbassador(props.accountId)}>Warn as ambassador</PushButton>
      </Show>
      <Show when={isStaff()}>
        <PushButton onPress={() => staff.commands.inspectPlayer(props.accountId)}>Inspect</PushButton>
      </Show>
    </>
  );
};
