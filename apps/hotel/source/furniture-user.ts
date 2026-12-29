import type { FurnitureArt, FurniturePurpose, RoomScene, TouchedFurniture } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import {
  type FurnitureContents,
  type FurnitureReference,
  type LiveTopic,
  type Player,
  readBillboard,
  readEngraving,
  type Room,
} from '@volt/world';

interface UserOptions {
  readonly room: Room;
  readonly player: Player;
  readonly contents: FurnitureContents;
  readonly session: HotelSession;
  readonly scene: RoomScene;
  readonly followLink: (link: string) => void;
}

type Use = (furniture: TouchedFurniture, art: FurnitureArt) => void;

const OWNER_PURPOSES: ReadonlySet<FurniturePurpose> = new Set(['credits', 'oneTimeUse', 'petTreatment', 'seed']);
const BUILDER_PURPOSES: ReadonlySet<FurniturePurpose> = new Set([
  'areaHider',
  'backdrop',
  'figureGate',
  'recolorable',
  'stackHeight',
]);
const RESTING_DICE_STATES = new Set(['', '0', '100']);
const TROPHY_LINE_SEPARATOR = '\t';
const WALK_HEIGHT_CLASS = 'tile_walkmagic';
const HORSE_CLASS = 'horse_';
const SCORE_STEPS: Readonly<Record<string, number>> = { dec: 1, inc: 2 };
const RESET_SCORE = 3;
const START_CLOCK = 1;
const RESET_CLOCK = 2;

export class FurnitureUser {
  readonly #options: UserOptions;
  readonly #uses: Readonly<Record<FurniturePurpose, Use>>;

  constructor(options: UserOptions) {
    this.#options = options;
    const { contents, furniture } = options.session;
    this.#uses = {
      areaHider: this.#showToBuilders('areaHider'),
      backdrop: this.#showToBuilders('backdrop'),
      badgeDisplay: this.#show('badgeDisplay'),
      billboard: ({ id }) => this.#openWebsite(id),
      counterClock: (clock) => furniture.use(clock, clock.layerTag === 'reset' ? RESET_CLOCK : START_CLOCK),
      credits: ({ id }, { credits }) => this.#offerCredits(id, credits),
      dice: (dice) => this.#playDice(dice),
      figureGate: this.#showToBuilders('figureGate'),
      forum: ({ id }) => this.#openForum(id),
      friendLock: (lock) => this.#useFriendLock(lock),
      gate: ({ id }) => furniture.enterGate(id),
      gift: ({ id }) => this.#lookAtGift(id),
      link: ({ id }, { link }) => options.followLink(this.#readProperty(id, 'internalLink') || link),
      mannequin: this.#show('mannequin'),
      moodLight: () => contents.openMoodLight(),
      musicPlayer: this.#show('musicPlayer'),
      note: ({ id }) => contents.openNote(id),
      oneTimeUse: this.#showToOwner('oneTimeUse'),
      petTreatment: (treatment, { name }) =>
        this.#showToOwner(name.startsWith(HORSE_CLASS) ? 'horseTreatment' : 'plantTreatment')(treatment),
      photo: this.#show('photo'),
      recolorable: this.#showToBuilders('recolorable'),
      recyclerBox: this.#show('recyclerBox'),
      scoreboard: (scoreboard) => {
        if (!(scoreboard.layerTag in SCORE_STEPS)) furniture.use(scoreboard, RESET_SCORE);
      },
      seed: this.#showToOwner('seed'),
      stackHeight: (tile, { name }) =>
        this.#showToBuilders(name.startsWith(WALK_HEIGHT_CLASS) ? 'walkHeight' : 'stackHeight')(tile),
      trophy: ({ id }) => this.#readTrophy(id),
      video: ({ id }) => contents.openVideos(id),
      wheel: ({ id }) => furniture.spinWheel(id),
      workbench: ({ id }) => contents.workbench.open(id),
    };
  }

  canUse(furniture: TouchedFurniture): boolean {
    const art = this.#options.scene.findFurnitureArt(furniture);
    return art !== undefined && (art.purpose !== undefined || art.animations.size > 1);
  }

  hasPurposeForPlayer({ id, kind }: FurnitureReference): boolean {
    const purpose = this.#options.scene.findFurnitureArt({ id, kind })?.purpose;
    if (!purpose) return false;
    if (OWNER_PURPOSES.has(purpose)) return this.#isOwn(id);
    return this.#options.room.canBuild || !BUILDER_PURPOSES.has(purpose);
  }

  use(furniture: TouchedFurniture): void {
    const { scene, session } = this.#options;
    const art = scene.findFurnitureArt(furniture);
    if (art?.purpose) this.#uses[art.purpose](furniture, art);
    else session.furniture.use(furniture);
  }

  press(furniture: TouchedFurniture): void {
    const { scene, session } = this.#options;
    const step = SCORE_STEPS[furniture.layerTag];
    if (step && scene.findFurnitureArt(furniture)?.purpose === 'scoreboard') session.furniture.use(furniture, step);
  }

  readonly consume = (id: number): void => {
    const { scene, session } = this.#options;
    const box = { kind: 'floor', id } as const;
    if (scene.findFurnitureArt(box)?.isGarmentBox) session.contents.unpackGarment(id);
    else session.furniture.use(box);
  };

  #show(topic: LiveTopic): (furniture: TouchedFurniture) => void {
    return ({ id }) => this.#options.contents.show({ kind: 'live', topic, furnitureId: id });
  }

  #showToBuilders(topic: LiveTopic): (furniture: TouchedFurniture) => void {
    return (furniture) => {
      if (this.#options.room.canBuild) this.#show(topic)(furniture);
    };
  }

  #showToOwner(topic: LiveTopic): (furniture: TouchedFurniture) => void {
    return (furniture) => {
      if (this.#isOwn(furniture.id)) this.#show(topic)(furniture);
    };
  }

  #openWebsite(id: number): void {
    const billboard = this.#options.room.floorFurniture.get(id);
    const url = billboard ? readBillboard(billboard).linkUrl : '';
    if (/^https?:/.test(url)) window.open(url, '_blank', 'noopener');
  }

  #openForum(id: number): void {
    const { room, session } = this.#options;
    const groupId = room.floorFurniture.get(id)?.groupLook?.id;
    if (groupId) session.community.forums.open(groupId);
  }

  #useFriendLock(lock: TouchedFurniture): void {
    const { room, session } = this.#options;
    const furniture = room.floorFurniture.get(lock.id);
    if (furniture && readEngraving(furniture)) this.#show('engraving')(lock);
    else session.furniture.use(lock);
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
    this.#options.contents.show({
      kind: 'gift',
      furnitureId: id,
      message: this.#readProperty(id, 'MESSAGE'),
      senderName: this.#readProperty(id, 'PURCHASER_NAME'),
      senderFigure: this.#readProperty(id, 'PURCHASER_FIGURE'),
      isFromStaff: this.#readProperty(id, 'TRUSTED_SENDER') === 'true',
      canOpen: this.#isOwn(id),
    });
  }

  #playDice({ id, layerTag }: TouchedFurniture): void {
    const { room, session } = this.#options;
    const isResting = RESTING_DICE_STATES.has(room.floorFurniture.get(id)?.state ?? '');
    if (layerTag === 'deactivate' && !isResting) session.furniture.clearDice(id);
    else session.furniture.throwDice(id);
  }

  #readProperty(id: number, name: string): string {
    return this.#options.room.floorFurniture.get(id)?.properties.get(name) ?? '';
  }

  #isOwn(id: number): boolean {
    const { player, room } = this.#options;
    return room.floorFurniture.get(id)?.ownerId === player.details?.id;
  }
}
