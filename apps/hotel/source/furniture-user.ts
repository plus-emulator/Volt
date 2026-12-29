import type { FurnitureArt, FurniturePurpose, RoomScene, TouchedFurniture } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { FurnitureContents, Player, Room } from '@volt/world';

interface UserOptions {
  readonly room: Room;
  readonly player: Player;
  readonly contents: FurnitureContents;
  readonly session: HotelSession;
  readonly scene: RoomScene;
}

type Use = (furniture: TouchedFurniture, art: FurnitureArt) => void;

const RESTING_DICE_STATES = new Set(['', '0', '100']);
const TROPHY_LINE_SEPARATOR = '\t';

export class FurnitureUser {
  readonly #options: UserOptions;
  readonly #uses: Readonly<Record<FurniturePurpose, Use>>;

  constructor(options: UserOptions) {
    this.#options = options;
    const { contents, furniture } = options.session;
    this.#uses = {
      note: ({ id }) => contents.openNote(id),
      moodLight: () => contents.openMoodLight(),
      trophy: ({ id }) => this.#readTrophy(id),
      credits: ({ id }, { credits }) => this.#offerCredits(id, credits),
      gift: ({ id }) => this.#lookAtGift(id),
      dice: (dice) => this.#playDice(dice),
      gate: ({ id }) => furniture.enterGate(id),
    };
  }

  use(furniture: TouchedFurniture): void {
    const { scene, session } = this.#options;
    const art = scene.findFurnitureArt(furniture);
    if (art?.purpose) this.#uses[art.purpose](furniture, art);
    else session.furniture.use(furniture);
  }

  #readTrophy(id: number): void {
    const { contents, room } = this.#options;
    const trophy = room.floorFurniture.get(id);
    if (!trophy) return;
    const [winnerName = '', date = '', ...lines] = trophy.state.split(TROPHY_LINE_SEPARATOR);
    const text = lines.join(TROPHY_LINE_SEPARATOR);
    contents.show({ kind: 'trophy', furnitureId: id, typeId: trophy.typeId, winnerName, date, text });
  }

  #offerCredits(id: number, credits: number): void {
    if (this.#isOwn(id)) this.#options.contents.show({ kind: 'credits', furnitureId: id, credits });
  }

  #lookAtGift(id: number): void {
    const { contents, room } = this.#options;
    const properties = room.floorFurniture.get(id)?.properties;
    const read = (name: string): string => properties?.get(name) ?? '';
    contents.show({
      kind: 'gift',
      furnitureId: id,
      message: read('MESSAGE'),
      senderName: read('PURCHASER_NAME'),
      senderFigure: read('PURCHASER_FIGURE'),
      isFromStaff: read('TRUSTED_SENDER') === 'true',
      canOpen: this.#isOwn(id),
    });
  }

  #playDice({ id, layerTag }: TouchedFurniture): void {
    const { room, session } = this.#options;
    const isResting = RESTING_DICE_STATES.has(room.floorFurniture.get(id)?.state ?? '');
    if (layerTag === 'deactivate' && !isResting) session.furniture.clearDice(id);
    else session.furniture.throwDice(id);
  }

  #isOwn(id: number): boolean {
    const { player, room } = this.#options;
    return room.floorFurniture.get(id)?.ownerId === player.details?.id;
  }
}
