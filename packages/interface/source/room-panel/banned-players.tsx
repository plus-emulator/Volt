import { onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { RemovableList } from './removable-list.tsx';

interface BannedPlayersProps {
  readonly controls: OwnershipControls;
}

export const BannedPlayers = (props: BannedPlayersProps) => {
  const players = followSource(props.controls.ownership, ({ bannedPlayers }) => bannedPlayers);
  onSettled(props.controls.requestBannedPlayers);
  return (
    <RemovableList
      entries={players()}
      emptyText="Nobody is banned from this room."
      buttonTitle="Lift ban"
      onRemove={({ id }) => props.controls.liftBan(id)}
    />
  );
};
