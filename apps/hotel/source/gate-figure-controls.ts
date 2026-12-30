import type { FigureControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { type GateGender, Player, type Room, readGateFigure, wearClothes } from '@volt/world';

interface GateSources {
  readonly figure: FigureControls;
  readonly room: Room;
  readonly settings: HotelSession['panelCommands']['furnitureSettings'];
}

const PLAIN_BODIES: Readonly<Record<GateGender, string>> = { M: 'hd-180-1', F: 'hd-600-1' };

export const createGateFigureControls =
  ({ figure, room, settings }: GateSources) =>
  (furnitureId: number, gender: GateGender): FigureControls => {
    const model = new Player();
    const gateFigure = readGateFigure(room.floorFurniture.get(furnitureId)?.state ?? '', gender);
    model.changeClubLevel(figure.player.isClubMember ? 1 : 0);
    if (figure.player.details) {
      model.describe({ ...figure.player.details, gender, figure: wearClothes(PLAIN_BODIES[gender], gateFigure) });
    }
    return {
      ...figure,
      player: model,
      hasFixedGender: true,
      commands: {
        requestSaved: figure.commands.requestSaved,
        save: figure.commands.save,
        wear: (chosen) => {
          settings.changeGateFigure(furnitureId, { ...chosen, gender });
          model.changeFigure(chosen.figure, gender);
        },
      },
    };
  };
