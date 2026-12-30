import type { GroupDetails, Player } from '@volt/world';
import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { RemovalCard } from './removal-card.tsx';

interface GroupDepartureProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly player: Player;
  readonly children: (depart: () => void) => SolidElement;
}

export const GroupDeparture = (props: GroupDepartureProps) => {
  const { commands, members, openGroup } = props.controls;
  const [isDeparting, setDeparting] = createSignal(false);
  const isOwner = () => props.details.role === 'owner';
  const ownId = followSource(props.player, ({ details }) => details?.id ?? 0);
  const removal = followSource(openGroup, (source) => source.removal);
  const leaving = () => (isDeparting() && removal()?.accountId === ownId() ? removal() : undefined);
  const depart = (): void => {
    setDeparting(true);
    if (!isOwner()) members.askRemoval(props.details.id, ownId());
  };
  const stay = (): void => {
    setDeparting(false);
    openGroup.forgetRemoval();
  };
  return (
    <>
      {props.children(depart)}
      <Show when={isDeparting() && isOwner()}>
        <ConfirmationCard
          question="Delete this Group?"
          consequence={`This deletes ${props.details.name} for good. Everyone leaves its homeroom for a moment.`}
          confirmTitle="Delete Group"
          onConfirm={() => commands.delete(props.details.id)}
          onClose={() => setDeparting(false)}
        />
      </Show>
      <Show when={leaving()}>
        {(asked) => (
          <RemovalCard
            question={`Are you sure you want to leave ${props.details.name}?`}
            confirmTitle="Leave Group"
            removal={asked()}
            onClose={stay}
            onConfirm={() => members.remove(props.details.id, ownId())}
          />
        )}
      </Show>
    </>
  );
};
