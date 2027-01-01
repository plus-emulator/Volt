import { isRoomOwner } from '@volt/world';
import { askRoomQuestion } from './ask-room-question.ts';
import type { ControlSources } from '../controls/hotel-controls.ts';

export const askToReload = ({ contributions, session, world }: ControlSources, isRollingBack: boolean): void => {
  if (!isRoomOwner(world.room)) return;
  askRoomQuestion(contributions, {
    id: 'room-reload',
    frame: isRollingBack ? 'red' : undefined,
    title: { key: isRollingBack ? 'wiredmenu.settings.room_state.roll_back' : 'wiredmenu.settings.room_state.reload' },
    text: {
      key: isRollingBack
        ? 'wiredmenu.settings.room_state.roll_back.warning'
        : 'wiredmenu.settings.room_state.reload.warning',
    },
    onAccept: () => session.panelCommands.wiredMenu.reloadRoom(isRollingBack),
  });
};
