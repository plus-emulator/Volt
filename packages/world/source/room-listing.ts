import type { RoomGroup } from './group.ts';
import type { EventTexts } from './room-events.ts';
import type { RoomPolicies } from './room-change.ts';

export interface RoomSearch {
  readonly category: string;
  readonly query: string;
}

export interface SavedSearch extends RoomSearch {
  readonly id: number;
}

interface ListedEvent extends EventTexts {
  readonly minutesLeft: number;
}

export interface RoomListing {
  readonly id: number;
  readonly name: string;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly hasKnownOwner: boolean;
  readonly description: string;
  readonly access: 'open' | 'doorbell' | 'password' | 'hidden';
  readonly playerCount: number;
  readonly capacity: number;
  readonly rating: number;
  readonly tags: readonly string[];
  readonly trade: RoomPolicies['trade'];
  readonly picturePath: string | undefined;
  readonly group: RoomGroup | undefined;
  readonly event: ListedEvent | undefined;
}

export type SectionExtent = 'complete' | 'shortened' | 'expanded';

export interface RoomSection {
  readonly code: string;
  readonly title: string;
  readonly extent: SectionExtent;
  readonly hasPictures: boolean;
  readonly rooms: readonly RoomListing[];
}

export interface FoundRooms extends RoomSearch {
  readonly sections: readonly RoomSection[];
}
