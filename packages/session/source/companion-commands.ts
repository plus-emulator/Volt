import {
  encodeChangeBotSetting,
  encodeMoveBot,
  encodeMovePet,
  encodePickUpBot,
  encodePickUpPet,
  encodePlaceBot,
  encodePlacePet,
  encodeRequestBots,
  encodeRequestBotSetting,
  encodeRequestPetCondition,
  encodeRequestPets,
  encodeRequestPetTricks,
  encodeScratchPet,
} from '@volt/protocol/panel-packets.ts';
import type { Avatar, BotSpeech, CompanionReference, Companions, Player, Tile } from '@volt/world';
import { BOT_SETTINGS } from './bot-settings.ts';
import { writeBotSpeech } from './bot-speech.ts';
import { createApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

interface CompanionOwner {
  readonly companions: Companions;
  readonly player: Player;
}

export class CompanionCommands {
  static readonly follow = createApplier<CompanionCommands>({
    horseChanged: (companions, { petId }) => companions.#refreshCondition(petId),
    petGainedExperience: (companions, { petId }) => companions.#refreshCondition(petId),
    petTreated: (companions, { petId }) => companions.#refreshCondition(petId),
    plantChanged: (companions, { petId }) => companions.#refreshCondition(petId),
    plantLeveledUp: (companions, { petId }) => companions.#refreshCondition(petId),
  });
  readonly #companions: Companions;
  readonly #player: Player;
  readonly #send: PacketSender;

  constructor({ companions, player }: CompanionOwner, send: PacketSender) {
    this.#companions = companions;
    this.#player = player;
    this.#send = send;
  }

  readonly requestOwned = (kind: CompanionReference['kind']): void => {
    this.#send(kind === 'pet' ? encodeRequestPets() : encodeRequestBots());
  };

  readonly place = ({ id, kind }: CompanionReference, { x, y }: Tile): void => {
    this.#send(kind === 'pet' ? encodePlacePet({ petId: id, x, y }) : encodePlaceBot({ botId: id, x, y }));
  };

  readonly move = ({ accountId, kind, roomIndex }: Avatar, { x, y }: Tile, rotation: number): void => {
    if (kind === 'bot') this.#send(encodeMoveBot({ roomIndex, x, y, rotation }));
    if (kind === 'pet') this.#send(encodeMovePet({ petId: accountId, x, y, rotation }));
  };

  readonly pickUp = ({ id, kind }: CompanionReference): void => {
    this.#send(kind === 'pet' ? encodePickUpPet({ petId: id }) : encodePickUpBot({ botId: id }));
  };

  readonly requestCondition = (petId: number): void => {
    this.#companions.watchPet(petId);
    this.#send(encodeRequestPetCondition({ petId }));
  };

  readonly requestTricks = (petId: number): void => {
    this.#send(encodeRequestPetTricks({ petId }));
  };

  readonly scratch = (petId: number): void => {
    this.#player.spendScratch();
    this.#send(encodeScratchPet({ petId }));
  };

  readonly requestSpeech = (botId: number): void => {
    this.#send(encodeRequestBotSetting({ botId, setting: BOT_SETTINGS.speech }));
  };

  readonly changeSpeech = (speech: BotSpeech): void => {
    this.#changeBot(speech.botId, 'speech', writeBotSpeech(speech));
  };

  readonly dressLikePlayer = (botId: number): void => this.#changeBot(botId, 'figure');

  readonly toggleWalking = (botId: number): void => this.#changeBot(botId, 'walking');

  readonly toggleDance = (botId: number): void => this.#changeBot(botId, 'dance');

  readonly rename = (botId: number, name: string): void => this.#changeBot(botId, 'name', name);

  #refreshCondition(petId: number): void {
    if (petId === this.#companions.watchedPetId) this.requestCondition(petId);
  }

  #changeBot(botId: number, setting: keyof typeof BOT_SETTINGS, value = ''): void {
    this.#send(encodeChangeBotSetting({ botId, setting: BOT_SETTINGS[setting], value }));
  }
}
