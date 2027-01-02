import type * as Interface from '@volt/interface';
import type * as World from '@volt/world';

export type Avatar = Pick<World.Avatar, 'accountId' | 'figure' | 'kind' | 'motto' | 'name' | 'position' | 'roomIndex'>;
export type Badge = Pick<World.Badge, 'code'>;
export type FloorFurniture = Pick<
  World.FloorFurniture,
  'id' | 'ownerId' | 'position' | 'rotation' | 'state' | 'typeId'
>;
export type Friend = Pick<World.Friend, 'figure' | 'id' | 'isOnline' | 'motto' | 'name'>;
export type OwnedFurniture = Pick<World.OwnedFurniture, 'id' | 'kind' | 'state' | 'typeId'>;
export type PastSpeech = Pick<World.PastSpeech, 'roomId' | 'speaker' | 'spokenAt' | 'text' | 'volume'>;
export type PlayerDetails = Pick<World.PlayerDetails, 'figure' | 'id' | 'motto' | 'name'>;
export type RoomListing = Pick<World.RoomListing, 'description' | 'id' | 'name' | 'ownerId' | 'ownerName'>;
export type RoomVisit = Pick<World.RoomVisit, 'phase' | 'roomId'>;
export type SelectedFurniture = Pick<
  Interface.SelectedFurniture,
  'id' | 'kind' | 'ownerId' | 'ownerName' | 'rotation' | 'state' | 'typeId'
>;
export type WallFurniture = Pick<World.WallFurniture, 'id' | 'ownerId' | 'spot' | 'state' | 'typeId'>;

export interface Speech extends Pick<World.Speech, 'id' | 'text' | 'volume'> {
  readonly speaker: Avatar;
}

export interface FurnitureStack {
  readonly top: OwnedFurniture;
  readonly furniture: readonly OwnedFurniture[];
}

export interface ButtonTargets {
  readonly avatar: Avatar;
  readonly companion: Avatar;
  readonly friend: Friend;
  readonly furniture: SelectedFurniture;
  readonly ownedFurniture: FurnitureStack;
  readonly pastSpeech: PastSpeech;
  readonly roomListing: RoomListing;
}

export interface PartPlaces {
  readonly avatarCard: { readonly avatar: Avatar };
  readonly chatBar: object;
  readonly conversation: { readonly friend: Friend; readonly text: string };
  readonly furnitureCard: { readonly furniture: SelectedFurniture };
  readonly hotelView: object;
  readonly purse: object;
  readonly reception: object;
  readonly room: object;
  readonly settings: object;
}
