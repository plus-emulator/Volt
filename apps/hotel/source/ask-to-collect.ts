import { isRoomOwner } from '@volt/world';
import type { ControlSources } from './hotel-controls.ts';

type CollectingCommand = ':pickall' | ':pickallbc' | ':ejectall';

const describeCollection = (command: CollectingCommand, isOwner: boolean): string => {
  if (command === ':pickall') return 'Pick up all your furniture in this room?';
  if (command === ':pickallbc') return 'Remove all warehouse furniture from this room?';
  return isOwner ? 'Return the furniture of all other players to them?' : 'Pick up all your furniture in this room?';
};

export const askToCollect = (
  { contributions, session, world: { room } }: ControlSources,
  command: CollectingCommand,
): void => {
  const isOwner = isRoomOwner(room);
  if (!isOwner && !(command === ':ejectall' && room.canBuild)) return;
  const close = contributions.questions.add({
    id: command,
    title: 'Are you sure?',
    text: describeCollection(command, isOwner),
    acceptTitle: 'Yes',
    declineTitle: 'Cancel',
    field: undefined,
    onAnswer: (answer) => {
      close();
      if (answer !== undefined) session.avatar.speak(command, 'talk');
    },
  });
};
