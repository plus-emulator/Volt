import type { PacketReader } from './packet-reader.ts';

const PICTURE_BIT = 1;
const GROUP_BIT = 2;
const PROMOTION_BIT = 4;
const OWNER_BIT = 8;

interface RoomGroup {
  readonly id: number;
  readonly name: string;
  readonly badge: string;
}

interface RoomPromotion {
  readonly name: string;
  readonly description: string;
  readonly minutesLeft: number;
}

export interface RoomListing {
  readonly id: number;
  readonly name: string;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly access: number;
  readonly playerCount: number;
  readonly capacity: number;
  readonly description: string;
  readonly tradePolicy: number;
  readonly score: number;
  readonly ranking: number;
  readonly category: number;
  readonly tags: readonly string[];
  readonly pictureName: string | undefined;
  readonly group: RoomGroup | undefined;
  readonly promotion: RoomPromotion | undefined;
  readonly hasKnownOwner: boolean;
}

const readGroup = (reader: PacketReader): RoomGroup => ({
  id: reader.readInteger(),
  name: reader.readString(),
  badge: reader.readString(),
});

const readPromotion = (reader: PacketReader): RoomPromotion => ({
  name: reader.readString(),
  description: reader.readString(),
  minutesLeft: reader.readInteger(),
});

export const readRoomListing = (reader: PacketReader): RoomListing => {
  const commonDetails = {
    id: reader.readInteger(),
    name: reader.readString(),
    ownerId: reader.readInteger(),
    ownerName: reader.readString(),
    access: reader.readInteger(),
    playerCount: reader.readInteger(),
    capacity: reader.readInteger(),
    description: reader.readString(),
    tradePolicy: reader.readInteger(),
    score: reader.readInteger(),
    ranking: reader.readInteger(),
    category: reader.readInteger(),
    tags: reader.readList((entry) => entry.readString()),
  };
  const extras = reader.readInteger();
  return {
    ...commonDetails,
    pictureName: extras & PICTURE_BIT ? reader.readString() : undefined,
    group: extras & GROUP_BIT ? readGroup(reader) : undefined,
    promotion: extras & PROMOTION_BIT ? readPromotion(reader) : undefined,
    hasKnownOwner: (extras & OWNER_BIT) !== 0,
  };
};
