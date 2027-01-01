import type { FigureControls } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import { type GateGender, Player, type Room, readGateFigure } from '@volt/world';

interface GateSources {
  readonly figure: FigureControls;
  readonly room: Room;
  readonly settings: HotelSession['panelCommands']['furnitureSettings'];
}

export const createGateFigureControls =
  ({ figure, room, settings }: GateSources) =>
  (furnitureId: number, gender: GateGender, onSaved: () => void): FigureControls => {
    const model = new Player();
    const gateFigure = readGateFigure(room.floorFurniture.get(furnitureId)?.state ?? '', gender);
    model.changeClubLevel(figure.player.isClubMember ? 1 : 0);
    if (figure.player.details) model.describe({ ...figure.player.details, gender, figure: gateFigure });
    return {
      ...figure,
      player: model,
      hasOnlyClothes: true,
      commands: {
        requestSaved: figure.commands.requestSaved,
        requestPopular: figure.commands.requestPopular,
        save: figure.commands.save,
        wear: (chosen) => {
          settings.changeGateFigure(furnitureId, { ...chosen, gender });
          onSaved();
        },
      },
    };
  };
