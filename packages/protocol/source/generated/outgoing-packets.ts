import { PacketWriter } from '../packet-writer.ts';

export const PROTOCOL_BUILD = 'WIN63-202612261737-810952826';

export const encodeClientHello = (packet: {
  readonly build: string;
  readonly clientType: string;
  readonly platform: number;
  readonly deviceCategory: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(4000)
    .writeString(packet.build)
    .writeString(packet.clientType)
    .writeInteger(packet.platform)
    .writeInteger(packet.deviceCategory)
    .finish();

export const encodeLogin = (packet: {
  readonly ticket: string;
  readonly elapsedMilliseconds: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1438).writeString(packet.ticket).writeInteger(packet.elapsedMilliseconds).finish();

export const encodePong = (): Uint8Array<ArrayBuffer> => new PacketWriter(1726).finish();

export const encodeEnterRoom = (packet: {
  readonly roomId: number;
  readonly password: string;
}): Uint8Array<ArrayBuffer> => new PacketWriter(3363).writeInteger(packet.roomId).writeString(packet.password).finish();

export const encodeAnswerDoorbell = (packet: {
  readonly playerName: string;
  readonly isWelcome: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2026).writeString(packet.playerName).writeBoolean(packet.isWelcome).finish();

export const encodeEnterOpenedRoom = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(65442).writeInteger(packet.roomId).finish();

export const encodeLeaveRoom = (): Uint8Array<ArrayBuffer> => new PacketWriter(941).finish();

export const encodeSearchRooms = (packet: {
  readonly category: string;
  readonly query: string;
}): Uint8Array<ArrayBuffer> => new PacketWriter(361).writeString(packet.category).writeString(packet.query).finish();

export const encodeWalk = (packet: { readonly x: number; readonly y: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1106).writeInteger(packet.x).writeInteger(packet.y).finish();

export const encodeUseFurniture = (packet: {
  readonly furnitureId: number;
  readonly parameter: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3922).writeInteger(packet.furnitureId).writeInteger(packet.parameter).finish();

export const encodeUseWallFurniture = (packet: {
  readonly furnitureId: number;
  readonly parameter: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1840).writeInteger(packet.furnitureId).writeInteger(packet.parameter).finish();

export const encodePlaceFurniture = (packet: { readonly placement: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1301).writeString(packet.placement).finish();

export const encodeMoveFurniture = (packet: {
  readonly furnitureId: number;
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1988)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.x)
    .writeInteger(packet.y)
    .writeInteger(packet.rotation)
    .finish();

export const encodeMoveWallFurniture = (packet: {
  readonly furnitureId: number;
  readonly wallPosition: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1956).writeInteger(packet.furnitureId).writeString(packet.wallPosition).finish();

export const encodeApplyDecoration = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3600).writeInteger(packet.furnitureId).finish();

export const encodePickUpFurniture = (packet: {
  readonly category: number;
  readonly furnitureId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3222).writeInteger(packet.category).writeInteger(packet.furnitureId).finish();

export const encodeRequestInventory = (): Uint8Array<ArrayBuffer> => new PacketWriter(308).finish();

export const encodeSay = (packet: {
  readonly text: string;
  readonly style: number;
  readonly trackingId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(91).writeString(packet.text).writeInteger(packet.style).writeInteger(packet.trackingId).finish();

export const encodeShout = (packet: { readonly text: string; readonly style: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3662).writeString(packet.text).writeInteger(packet.style).finish();

export const encodeWhisper = (packet: { readonly text: string; readonly style: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2587).writeString(packet.text).writeInteger(packet.style).finish();

export const encodeStartTyping = (): Uint8Array<ArrayBuffer> => new PacketWriter(2712).finish();

export const encodeStopTyping = (): Uint8Array<ArrayBuffer> => new PacketWriter(2006).finish();

export const encodeExpress = (packet: { readonly expression: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2475).writeInteger(packet.expression).finish();

export const encodeDance = (packet: { readonly dance: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(349).writeInteger(packet.dance).finish();

export const encodeShowSign = (packet: { readonly signNumber: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(68).writeInteger(packet.signNumber).finish();

export const encodeChangePosture = (packet: { readonly posture: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(241).writeInteger(packet.posture).finish();

export const encodeDropCarriedItem = (): Uint8Array<ArrayBuffer> => new PacketWriter(2688).finish();

export const encodeRequestPurse = (): Uint8Array<ArrayBuffer> => new PacketWriter(1474).finish();

export const encodeRequestCatalogue = (packet: { readonly mode: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(540).writeString(packet.mode).finish();

export const encodeOpenCataloguePage = (packet: {
  readonly pageId: number;
  readonly offerId: number;
  readonly mode: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3742).writeInteger(packet.pageId).writeInteger(packet.offerId).writeString(packet.mode).finish();

export const encodeBuyOffer = (packet: {
  readonly pageId: number;
  readonly offerId: number;
  readonly request: string;
  readonly quantity: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3179)
    .writeInteger(packet.pageId)
    .writeInteger(packet.offerId)
    .writeString(packet.request)
    .writeInteger(packet.quantity)
    .finish();

export const encodeRedeemVoucher = (packet: { readonly code: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(588).writeString(packet.code).finish();

export const encodeRequestPlayer = (): Uint8Array<ArrayBuffer> => new PacketWriter(1298).finish();
