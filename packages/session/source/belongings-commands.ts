import { BadgeCommands } from './badge-commands.ts';
import { EffectCommands } from './effect-commands.ts';
import { HabbiconCommands } from './habbicon-commands.ts';
import type { HotelWorld } from './hotel-world.ts';
import { NewThingsCommands } from './new-things-commands.ts';
import type { PacketSender } from './packet-sender.ts';

export class BelongingsCommands {
  readonly badges: BadgeCommands;
  readonly effects: EffectCommands;
  readonly habbicons: HabbiconCommands;
  readonly newThings: NewThingsCommands;

  constructor({ newThings }: Pick<HotelWorld, 'newThings'>, send: PacketSender) {
    this.badges = new BadgeCommands(send);
    this.effects = new EffectCommands(send);
    this.habbicons = new HabbiconCommands(send);
    this.newThings = new NewThingsCommands(newThings, send);
  }
}
