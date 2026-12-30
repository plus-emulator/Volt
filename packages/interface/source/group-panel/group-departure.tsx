import type { GroupDetails, Player } from '@volt/world';
import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface GroupDepartureProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly player: Player;
  readonly children: (depart: () => void) => SolidElement;
}

export const GroupDeparture = (props: GroupDepartureProps) => {
  const { commands, members, openGroup } = props.controls;
  const readText = useWindowTexts();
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
          question={readText('group.deleteconfirm.title')}
          consequence={readText('group.deleteconfirm.desc')}
          confirmTitle={readText('generic.ok')}
          onConfirm={() => commands.delete(props.details.id)}
          onClose={() => setDeparting(false)}
        />
      </Show>
      <Show when={leaving()}>
        {(asked) => (
          <ConfirmationCard
            question={readText('group.leaveconfirm.title')}
            consequence={
              asked().furnitureCount > 0
                ? readText('group.leaveconfirm.desc', { amount: asked().furnitureCount })
                : readText('group.leaveconfirm_nofurni.desc')
            }
            confirmTitle={readText('generic.ok')}
            onConfirm={() => members.remove(props.details.id, ownId())}
            onClose={stay}
          />
        )}
      </Show>
    </>
  );
};
