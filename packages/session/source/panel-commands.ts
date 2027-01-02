import type { IncomingPacket } from '@volt/protocol';
import { BadgeCommands } from './badge-commands.ts';
import { CameraCommands } from './camera-commands.ts';
import { CampaignCommands } from './campaign-commands.ts';
import { CatalogueCommands } from './catalogue-commands.ts';
import { CinematicCommands } from './cinematic-commands.ts';
import { CompanionCommands } from './companion-commands.ts';
import { CompetitionCommands } from './competition-commands.ts';
import { ContentsCommands } from './contents-commands.ts';
import { ContestantCommands } from './contestant-commands.ts';
import { DragonAdoptionCommands } from './dragon-adoption-commands.ts';
import { EffectCommands } from './effect-commands.ts';
import { FigureCommands } from './figure-commands.ts';
import { FirstVisitCommands } from './first-visit-commands.ts';
import { ForumCommands } from './forum-commands.ts';
import { FurnitureSettingsCommands } from './furniture-settings-commands.ts';
import { GroupCommands } from './group-commands.ts';
import { HabbiconCommands } from './habbicon-commands.ts';
import { ChatReviewCommands } from './chat-review-commands.ts';
import { HelpCommands } from './help-commands.ts';
import { HotelNewsCommands } from './hotel-news-commands.ts';
import type { HotelWorld } from './hotel-world.ts';
import { InventoryCommands } from './inventory-commands.ts';
import { LabelCommands } from './label-commands.ts';
import { LinkCommands } from './link-commands.ts';
import { MarketplaceCommands } from './marketplace-commands.ts';
import { MemberCommands } from './member-commands.ts';
import { ModerationCommands } from './moderation-commands.ts';
import { NewcomerCommands } from './newcomer-commands.ts';
import { NewThingsCommands } from './new-things-commands.ts';
import { OwnershipCommands } from './ownership-commands.ts';
import type { PacketSender } from './packet-sender.ts';
import { PetCareCommands } from './pet-care-commands.ts';
import { PollCommands } from './poll-commands.ts';
import { PreferenceCommands } from './preference-commands.ts';
import { ProgressCommands } from './progress-commands.ts';
import { RecyclerCommands } from './recycler-commands.ts';
import { RespectCommands } from './respect-commands.ts';
import { RentalCommands } from './rental-commands.ts';
import { ResolutionCommands } from './resolution-commands.ts';
import { RoomEventCommands } from './room-event-commands.ts';
import { SafetyCommands } from './safety-commands.ts';
import { ScreenCommands } from './screen-commands.ts';
import { type RoomDoors, SnowstormCommands } from './snowstorm-commands.ts';
import { StaffCommands } from './staff-commands.ts';
import { TradeCommands } from './trade-commands.ts';
import { WarehouseCommands } from './warehouse-commands.ts';
import { WiredChestCommands } from './wired-chest-commands.ts';
import { WiredCommands } from './wired-commands.ts';
import { WiredMenuCommands } from './wired-menu-commands.ts';
import { WiredTradeCommands } from './wired-trade-commands.ts';
import { WorkbenchCommands } from './workbench-commands.ts';

export interface CommandSources {
  readonly world: HotelWorld;
  readonly doors: RoomDoors;
  readonly send: PacketSender;
}

const createPlayerCommands = ({ send, world }: CommandSources) => ({
  badges: new BadgeCommands(send),
  camera: new CameraCommands(world.camera, send),
  companions: new CompanionCommands(world, send),
  effects: new EffectCommands(send),
  figure: new FigureCommands(send),
  firstVisit: new FirstVisitCommands(send),
  habbicons: new HabbiconCommands(send),
  inventory: new InventoryCommands(world.inventory, send),
  newcomer: new NewcomerCommands(world.newcomerGifts, send),
  newThings: new NewThingsCommands(world.newThings, send),
  petCare: new PetCareCommands(world.breeding, send),
  preferences: new PreferenceCommands(world, send),
  progress: new ProgressCommands(world.progress, send),
  respects: new RespectCommands(world.player, send),
  trade: new TradeCommands(send),
});

const createRoomCommands = ({ send, world }: CommandSources) => ({
  contents: new ContentsCommands(world, send),
  furnitureSettings: new FurnitureSettingsCommands(send),
  moderation: new ModerationCommands(world.room, send),
  ownership: new OwnershipCommands(world, send),
  polls: new PollCommands(send),
  rentals: new RentalCommands(world, send),
  resolutions: new ResolutionCommands(world.resolutions, send),
  workbench: new WorkbenchCommands(world.contents, send),
});

const createHotelCommands = ({ doors, send, world }: CommandSources) => ({
  campaigns: new CampaignCommands(world.hotelCampaigns, send),
  catalogue: new CatalogueCommands(send),
  competition: new CompetitionCommands(world, send),
  chatReview: new ChatReviewCommands(world.helpDesk, send),
  contestant: new ContestantCommands(send),
  dragonAdoption: new DragonAdoptionCommands(world.dragonAdoption, send),
  forums: new ForumCommands(world, send),
  groups: new GroupCommands(world, send),
  help: new HelpCommands(world.helpDesk, doors, send),
  hotelNews: new HotelNewsCommands(send),
  market: new MarketplaceCommands(world.marketplace, send),
  members: new MemberCommands(world, send),
  recycler: new RecyclerCommands(send),
  roomEvents: new RoomEventCommands(send),
  safety: new SafetyCommands(world, send),
  snowstorm: new SnowstormCommands(world, doors, send),
  staff: new StaffCommands(send),
  warehouse: new WarehouseCommands(world.warehouse, send),
});

const createWiredCommands = ({ send, world }: CommandSources) => ({
  cinematic: new CinematicCommands(world.wiredRoom.cinematic, send),
  labels: new LabelCommands(send),
  links: new LinkCommands(world.wiredRoom.links, send),
  screens: new ScreenCommands(world.wiredRoom.screens, send),
  wired: new WiredCommands(world.wired, send),
  wiredChests: new WiredChestCommands(world.wiredChests, send),
  wiredMenu: new WiredMenuCommands(world.wiredMenu, send),
  wiredTrade: new WiredTradeCommands(world.wiredChests, send),
});

export const createPanelCommands = (sources: CommandSources) => ({
  ...createPlayerCommands(sources),
  ...createRoomCommands(sources),
  ...createHotelCommands(sources),
  ...createWiredCommands(sources),
});

export type PanelCommands = ReturnType<typeof createPanelCommands>;

export const followPanelPacket = (commands: PanelCommands, packet: IncomingPacket): void => {
  ForumCommands.follow(commands.forums, packet.kind, packet);
  GroupCommands.follow(commands.groups, packet.kind, packet);
  MemberCommands.follow(commands.members, packet.kind, packet);
  InventoryCommands.follow(commands.inventory, packet.kind, packet);
  CompanionCommands.follow(commands.companions, packet.kind, packet);
  ContentsCommands.follow(commands.contents, packet.kind, packet);
  RentalCommands.follow(commands.rentals, packet.kind, packet);
  WiredCommands.follow(commands.wired, packet.kind, packet);
  WiredChestCommands.follow(commands.wiredChests, packet.kind, packet);
  WiredTradeCommands.follow(commands.wiredTrade, packet.kind, packet);
  CampaignCommands.follow(commands.campaigns, packet.kind, packet);
  CompetitionCommands.follow(commands.competition, packet.kind, packet);
  ResolutionCommands.follow(commands.resolutions, packet.kind, packet);
  HelpCommands.follow(commands.help, packet.kind, packet);
  SnowstormCommands.follow(commands.snowstorm, packet.kind, packet);
};
