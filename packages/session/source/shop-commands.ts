import { CatalogueCommands } from './catalogue-commands.ts';
import { ClubCommands } from './club-commands.ts';
import { DragonAdoptionCommands } from './dragon-adoption-commands.ts';
import type { HotelWorld } from './hotel-world.ts';
import { MarketplaceCommands } from './marketplace-commands.ts';
import type { PacketSender } from './packet-sender.ts';
import { RecyclerCommands } from './recycler-commands.ts';
import { RoomEventCommands } from './room-event-commands.ts';
import { TargetedOfferCommands } from './targeted-offer-commands.ts';
import { WarehouseCommands } from './warehouse-commands.ts';

type ShopWorld = Pick<HotelWorld, 'dragonAdoption' | 'marketplace' | 'targetedOffers' | 'warehouse'>;

export class ShopCommands {
  readonly catalogue: CatalogueCommands;
  readonly club: ClubCommands;
  readonly dragonAdoption: DragonAdoptionCommands;
  readonly market: MarketplaceCommands;
  readonly recycler: RecyclerCommands;
  readonly roomEvents: RoomEventCommands;
  readonly targetedOffers: TargetedOfferCommands;
  readonly warehouse: WarehouseCommands;

  constructor(world: ShopWorld, send: PacketSender, sendFromPanel: PacketSender) {
    const { dragonAdoption, marketplace, targetedOffers, warehouse } = world;
    this.catalogue = new CatalogueCommands(sendFromPanel);
    this.club = new ClubCommands(send);
    this.dragonAdoption = new DragonAdoptionCommands(dragonAdoption, sendFromPanel);
    this.market = new MarketplaceCommands(marketplace, sendFromPanel);
    this.recycler = new RecyclerCommands(sendFromPanel);
    this.roomEvents = new RoomEventCommands(send);
    this.targetedOffers = new TargetedOfferCommands(targetedOffers, send);
    this.warehouse = new WarehouseCommands(warehouse, sendFromPanel);
  }
}
