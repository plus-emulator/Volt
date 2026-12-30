import type { HotelControls, PreferenceControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { createWiredChestControls } from './wired-chest-controls.ts';
import { createWiredControls } from './wired-controls.ts';
import { createWiredRoomControls } from './wired-room-controls.ts';

const UNKNOWN_HASH = 0;

const REMOVAL_TEXT = 'Wired forgets this variable and everything it kept, and the boxes that use it lose it.';

const askBeforeRemovingVariables = ({ contributions, session, world }: ControlSources): void => {
  const { removal } = world.wiredRoom;
  let removeQuestion: (() => void) | undefined;
  removal.subscribe(() => {
    removeQuestion?.();
    removeQuestion = undefined;
    const { furniture } = removal;
    if (!furniture) return;
    removeQuestion = contributions.questions.add({
      id: 'variable-removal',
      title: 'Pick up this variable?',
      text: REMOVAL_TEXT,
      acceptTitle: 'Pick it up',
      declineTitle: { key: 'generic.cancel' },
      field: undefined,
      onAnswer: (answer) => {
        removal.forget();
        if (answer !== undefined) session.furniture.pickUpVariable(furniture);
      },
    });
  });
};

export const createWiredToolControls = (
  sources: ControlSources,
  preferences: PreferenceControls,
): Pick<HotelControls, 'wired' | 'wiredChests' | 'wiredMenu' | 'wiredRoom'> => {
  const { loadDescriber, session, settings, stage, world } = sources;
  const wiredChests = createWiredChestControls(sources);
  askBeforeRemovingVariables(sources);
  return {
    wired: createWiredControls(session.panelCommands.wired, world),
    wiredChests,
    wiredRoom: createWiredRoomControls(world.wiredRoom, session, settings.assetUrl),
    wiredMenu: {
      menu: world.wiredMenu,
      wired: world.wired,
      room: world.room,
      commands: session.panelCommands.wiredMenu,
      picking: stage.picking,
      preferences,
      chests: wiredChests,
      refreshVariables: () => session.panelCommands.wired.refreshVariables(UNKNOWN_HASH),
      loadDescriber,
    },
  };
};
