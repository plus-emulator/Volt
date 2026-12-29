import type { IncomingPacket } from '@volt/protocol';
import { ForumCommands } from './forum-commands.ts';
import { GroupCommands } from './group-commands.ts';
import type { HotelWorld } from './hotel-world.ts';
import { MemberCommands } from './member-commands.ts';
import type { PacketSender } from './packet-sender.ts';

type CommunityWorld = Pick<HotelWorld, 'forums' | 'groups' | 'openForum' | 'openGroup'>;

export class CommunityCommands {
  readonly forums: ForumCommands;
  readonly groups: GroupCommands;
  readonly members: MemberCommands;

  constructor(world: CommunityWorld, send: PacketSender) {
    this.forums = new ForumCommands(world, send);
    this.groups = new GroupCommands(world, send);
    this.members = new MemberCommands(world.openGroup, send);
  }

  follow(packet: IncomingPacket): void {
    this.forums.follow(packet);
    this.groups.follow(packet.kind);
    this.members.follow(packet.kind);
  }
}
