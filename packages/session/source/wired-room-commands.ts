import type { IncomingPacket } from '@volt/protocol';
import { CinematicCommands } from './cinematic-commands.ts';
import { ClickCommands } from './click-commands.ts';
import { LabelCommands } from './label-commands.ts';
import { LinkCommands } from './link-commands.ts';
import type { PacketSender } from './packet-sender.ts';
import { RankingCommands } from './ranking-commands.ts';
import { ScreenCommands } from './screen-commands.ts';

export class WiredRoomCommands {
  readonly cinematic: CinematicCommands;
  readonly clicks: ClickCommands;
  readonly labels: LabelCommands;
  readonly links: LinkCommands;
  readonly rankings: RankingCommands;
  readonly screens: ScreenCommands;

  constructor(send: PacketSender) {
    this.cinematic = new CinematicCommands(send);
    this.clicks = new ClickCommands(send);
    this.labels = new LabelCommands(send);
    this.links = new LinkCommands(send);
    this.rankings = new RankingCommands(send);
    this.screens = new ScreenCommands(send);
  }

  follow(kind: IncomingPacket['kind']): void {
    if (kind === 'roomEntered') this.rankings.requestAll();
  }
}
