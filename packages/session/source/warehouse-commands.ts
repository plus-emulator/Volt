import {
  encodeHangWarehouseFurniture,
  encodeOpenCataloguePage,
  encodePlaceWarehouseFurniture,
  encodeRequestCatalogue,
} from '@volt/protocol/panel-packets.ts';
import type { FloorFurniture, WallFurniture, Warehouse, WarehousePlacement } from '@volt/world';
import { NO_CHOSEN_OFFER, WAREHOUSE_MODE } from './catalogue-modes.ts';
import type { PacketSender } from './packet-sender.ts';
import { writeWallPosition } from './wall-spot.ts';

const ANY_PAGE = -1;

type WarehouseOffer = Pick<WarehousePlacement, 'offerId' | 'variant'>;

export class WarehouseCommands {
  readonly #warehouse: Warehouse;
  readonly #send: PacketSender;

  constructor(warehouse: Warehouse, send: PacketSender) {
    this.#warehouse = warehouse;
    this.#send = send;
  }

  request(): void {
    this.#send(encodeRequestCatalogue({ mode: WAREHOUSE_MODE }));
  }

  openPage(pageId: number, chosenOfferId = NO_CHOSEN_OFFER): void {
    this.#send(encodeOpenCataloguePage({ pageId, offerId: chosenOfferId, mode: WAREHOUSE_MODE }));
  }

  placeOnFloor({ offerId, variant }: WarehouseOffer, { position, rotation }: FloorFurniture): void {
    const spot = { kind: 'floor', x: position.x, y: position.y, rotation } as const;
    this.#place({ pageId: ANY_PAGE, offerId, variant, spot }, false);
  }

  hang({ offerId, variant }: WarehouseOffer, { spot }: WallFurniture): void {
    const wallPosition = writeWallPosition(spot);
    this.#place({ pageId: ANY_PAGE, offerId, variant, spot: { kind: 'wall', wallPosition } }, false);
  }

  answerHiding(isAccepted: boolean): void {
    const { hidingPlacement } = this.#warehouse;
    this.#warehouse.forgetQuestion();
    if (isAccepted && hidingPlacement) this.#place(hidingPlacement, true);
  }

  #place({ spot, ...offer }: WarehousePlacement, canHideRoom: boolean): void {
    this.#send(
      spot.kind === 'floor'
        ? encodePlaceWarehouseFurniture({ ...offer, x: spot.x, y: spot.y, rotation: spot.rotation, canHideRoom })
        : encodeHangWarehouseFurniture({ ...offer, wallPosition: spot.wallPosition, canHideRoom }),
    );
  }
}
