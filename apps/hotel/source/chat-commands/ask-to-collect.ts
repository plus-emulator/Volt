import type { WindowTextKey } from '@volt/interface/window-text-keys';
import { isRoomOwner } from '@volt/world';
import { askRoomQuestion } from './ask-room-question.ts';
import type { ControlSources } from '../controls/hotel-controls.ts';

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
  askRoomQuestion(contributions, {
    id: command,
    title: { key: 'generic.alert.title' },
    text: { key: nameCollection(command, isOwner) },
    onAccept: () => session.avatar.speak(command, 'talk'),
  });
};
