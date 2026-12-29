import type { IncomingPacket } from '@volt/protocol';
import type { WiredChests, WiredMenu } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';
import { WiredChestCommands } from './wired-chest-commands.ts';
import { WiredMenuCommands } from './wired-menu-commands.ts';
import { WiredTradeCommands } from './wired-trade-commands.ts';

interface WiredToolsWorld {
  readonly wiredChests: WiredChests;
  readonly wiredMenu: WiredMenu;
}

export class WiredToolCommands {
  readonly chests: WiredChestCommands;
  readonly menu: WiredMenuCommands;
  readonly trade: WiredTradeCommands;

  constructor({ wiredChests, wiredMenu }: WiredToolsWorld, send: PacketSender) {
    this.chests = new WiredChestCommands(wiredChests, send);
    this.menu = new WiredMenuCommands(wiredMenu, send);
    this.trade = new WiredTradeCommands(wiredChests, send);
  }

  follow(packet: IncomingPacket): void {
    this.chests.follow(packet);
    this.trade.follow(packet);
  }
}
