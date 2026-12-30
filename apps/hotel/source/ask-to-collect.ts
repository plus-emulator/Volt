import type { WindowTextKey } from '@volt/interface/window-text-keys';
import { isRoomOwner } from '@volt/world';
import type { ControlSources } from './hotel-controls.ts';

type CollectingCommand = ':pickall' | ':pickallbc' | ':ejectall';

const nameCollection = (command: CollectingCommand, isOwner: boolean): WindowTextKey => {
  if (command === ':pickallbc') return 'room.confirm.pick_all_bc';
  return command === ':ejectall' && isOwner ? 'room.confirm.eject_all' : 'room.confirm.pick_all';
};

export const askToCollect = (
  { contributions, session, world: { room } }: ControlSources,
  command: CollectingCommand,
): void => {
  const isOwner = isRoomOwner(room);
  if (!isOwner && !(command === ':ejectall' && room.canBuild)) return;
  const close = contributions.questions.add({
    id: command,
    title: { key: 'generic.alert.title' },
    text: { key: nameCollection(command, isOwner) },
    acceptTitle: { key: 'generic.ok' },
    declineTitle: { key: 'generic.cancel' },
    field: undefined,
    onAnswer: (answer) => {
      close();
      if (answer !== undefined) session.avatar.speak(command, 'talk');
    },
  });
};
