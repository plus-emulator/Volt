import type { FurniturePanelTopic } from '@volt/interface';
import type { FurnitureArt, FurniturePurpose, TouchedFurniture } from '@volt/scene';
import { readBillboard, readEngraving, readResolution } from '@volt/world';
import { isFullWebAddress } from '../hotel-files/web-address.ts';
import type { FurnitureUser, UserOptions } from './furniture-user.ts';
import { SCORE_STEPS } from './score-steps.ts';

type Use = (furniture: TouchedFurniture, art: FurnitureArt) => void;

const RESTING_DICE_STATES = new Set(['', '0', '100']);
const TROPHY_LINE_SEPARATOR = '\t';
const WALK_HEIGHT_CLASS = 'tile_walkmagic';
const RESET_SCORE = 3;
const START_OR_STOP_MUSIC = -2;
const START_CLOCK = 1;
const RESET_CLOCK = 2;

export class FurnitureUses {
  readonly #options: UserOptions;
  readonly #uses: Readonly<Record<FurniturePurpose, Use>>;

  constructor(options: UserOptions, switchFurniture: FurnitureUser['switch']) {
    this.#options = options;
    const { furniture, panelCommands } = options.session;
    const { contents, rentals, workbench } = panelCommands;
    this.#uses = {
      areaHider: this.#show('areaHider'),
      backdrop: this.#show('backdrop'),
      badgeDisplay: this.#show('badgeDisplay'),
      billboard: ({ id }) => this.#openWebsite(id),
      counterClock: (clock) => switchFurniture(clock, clock.layerTag === 'reset' ? RESET_CLOCK : START_CLOCK),
      credits: ({ id }, { credits }) => options.furniturePanel.open({ kind: 'credits', furnitureId: id, credits }),
      dice: (dice) => this.#playDice(dice),
      figureGate: this.#show('figureGate'),
      forum: ({ id }) => this.#openForum(id),
      friendLock: this.#useFriendLock('engraving'),
      gate: ({ id }) => furniture.enterGate(id),
      gift: ({ id }) => this.#lookAtGift(id),
      groupFurniture: (item) => switchFurniture(item),
      link: ({ id }, { link }) => options.followLink(this.#readProperty(id, 'internalLink') || link),
      mannequin: this.#show('mannequin'),
      moodLight: () => contents.openMoodLight(),
      musicPlayer: (player) => this.#useMusicPlayer(player),
      mysteryBox: ({ id }) => contents.openMysteryBox(id),
      mysteryTrophy: this.#show('mysteryTrophy'),
      note: ({ id }) => contents.openNote(id),
      oneTimeUse: this.#show('oneTimeUse'),
      petTreatment: this.#show('treatment'),
      photo: this.#show('photo'),
      randomTeleport: (teleport) => switchFurniture(teleport),
      recolorable: this.#show('recolorable'),
      recyclerBox: this.#show('recyclerBox'),
      rentableSpace: ({ id }) => rentals.openSpace(id),
      resolution: (statue) => this.#useResolution(statue),
      scoreboard: (scoreboard) => {
        if (!(scoreboard.layerTag in SCORE_STEPS)) switchFurniture(scoreboard, RESET_SCORE);
      },
      seed: this.#show('seed'),
      skullLock: this.#useFriendLock('skullEngraving'),
      stackHeight: (tile, { name }) =>
        this.#show(name.startsWith(WALK_HEIGHT_CLASS) ? 'walkHeight' : 'stackHeight')(tile),
      trophy: ({ id }) => this.#readTrophy(id),
      video: ({ id }) => {
        contents.requestVideos(id);
        options.openPanel('video-screen', String(id));
      },
      wantedPoster: this.#useFriendLock('wantedEngraving'),
      wheel: ({ id }) => furniture.spinWheel(id),
      workbench: ({ id }) => workbench.open(id),
    };
  }

  use(furniture: TouchedFurniture, art: FurnitureArt, purpose: FurniturePurpose): void {
    this.#uses[purpose](furniture, art);
  }

  #show(topic: FurniturePanelTopic): (furniture: TouchedFurniture) => void {
    return ({ id }) => this.#options.furniturePanel.open({ kind: 'panel', topic, furnitureId: id });
  }

  #useResolution(statue: TouchedFurniture): void {
    const placed = this.#options.room.floorFurniture.get(statue.id);
    if (!placed) return;
    if (readResolution(placed).stage === 'open') this.#options.session.panelCommands.resolutions.open(statue.id);
    else this.#show('resolution')(statue);
  }

  #openWebsite(id: number): void {
    const billboard = this.#options.room.floorFurniture.get(id);
    const url = billboard ? readBillboard(billboard).linkUrl : '';
    if (!url.startsWith('http') || !isFullWebAddress(url)) return;
    const close = this.#options.contributions.questions.add({
      id: `billboard-${id}`,
      title: 'Open a website?',
      text: `This billboard opens a website at ${new URL(url).host}.`,
      acceptTitle: 'Open',
      declineTitle: { key: 'generic.cancel' },
      field: undefined,
      onAnswer: (answer) => {
        close();
        if (answer !== undefined) window.open(url, '_blank', 'noopener');
      },
    });
  }

  #findGroupId(id: number): number | undefined {
    return this.#options.room.floorFurniture.get(id)?.groupLook?.id;
  }

  #openForum(id: number): void {
    const groupId = this.#findGroupId(id);
    if (groupId) this.#options.followLink(`groupforum/${groupId}`);
  }

  #useMusicPlayer(musicPlayer: TouchedFurniture): void {
    const { player, room, session } = this.#options;
    if (room.floorFurniture.get(musicPlayer.id)?.ownerId === player.details?.id) this.#show('musicPlayer')(musicPlayer);
    else session.furniture.use(musicPlayer, START_OR_STOP_MUSIC);
  }

  #useFriendLock(engraving: FurniturePanelTopic): (lock: TouchedFurniture) => void {
    const { room, session } = this.#options;
    return (lock) => {
      const furniture = room.floorFurniture.get(lock.id);
      if (furniture && readEngraving(furniture)) this.#show(engraving)(lock);
      else session.furniture.use(lock);
    };
  }

  #readTrophy(id: number): void {
    const { furniturePanel, room } = this.#options;
    const trophy = room.floorFurniture.get(id);
    if (!trophy) return;
    const [winnerName = '', date = '', ...lines] = trophy.state.split(TROPHY_LINE_SEPARATOR);
    const text = lines.join(TROPHY_LINE_SEPARATOR);
    furniturePanel.open({ kind: 'trophy', furnitureId: id, typeId: trophy.typeId, winnerName, date, text });
  }

  #lookAtGift(id: number): void {
    const { furniturePanel, player, room } = this.#options;
    furniturePanel.open({
      kind: 'gift',
      furnitureId: id,
      message: this.#readProperty(id, 'MESSAGE'),
      senderName: this.#readProperty(id, 'PURCHASER_NAME'),
      senderFigure: this.#readProperty(id, 'PURCHASER_FIGURE'),
      isFromStaff: this.#readProperty(id, 'TRUSTED_SENDER') === 'true',
      canOpen: room.floorFurniture.get(id)?.ownerId === player.details?.id,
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
}
