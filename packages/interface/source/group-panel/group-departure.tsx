import type { GroupDetails, Player } from '@volt/world';
import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createRemoval } from './create-removal.ts';

interface GroupDepartureProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly player: Player;
  readonly children: (depart: () => void) => SolidElement;
}

export const GroupDeparture = (props: GroupDepartureProps) => {
  const readText = useWindowTexts();
  const [isDeleting, setDeleting] = createSignal(false);
  const ownId = followSource(props.player, ({ details }) => details?.id ?? 0);
  const { ask, close, confirm, removal } = createRemoval(props.controls, () => props.details.id, ownId);
  const depart = (): void => {
    if (props.details.role === 'owner') setDeleting(true);
    else ask(false);
  };
  return (
    <>
      {props.children(depart)}
      <Show when={isDeleting()}>
        <ConfirmationCard
          question={readText('group.deleteconfirm.title')}
          consequence={readText('group.deleteconfirm.desc')}
          confirmTitle={readText('generic.ok')}
          onConfirm={() => props.controls.commands.delete(props.details.id)}
          onClose={() => setDeleting(false)}
        />
      </Show>
      <Show when={removal()}>
        {(asked) => (
          <ConfirmationCard
            question={readText('group.leaveconfirm.title')}
            consequence={
              asked().furnitureCount > 0
                ? readText('group.leaveconfirm.desc', { amount: asked().furnitureCount })
                : readText('group.leaveconfirm_nofurni.desc')
            }
            confirmTitle={readText('generic.ok')}
            onConfirm={confirm}
            onClose={close}
          />
        )}
      </Show>
    </>
  );
};
