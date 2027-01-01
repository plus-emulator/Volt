import type { BubbleWidth } from './preferences.ts';
import type { Avatar, Expression } from './avatar.ts';
import type { FurnitureReference } from './furniture.ts';
import type { RoomGroup } from './group.ts';

export interface RoomAppearance {
  readonly floor: string;
  readonly wallpaper: string;
  readonly landscape: string;
  readonly hasHiddenWalls: boolean;
  readonly wallThickness: number;
  readonly floorThickness: number;
}

export interface RoomPolicies {
  readonly trade: 'nobody' | 'owner' | 'everyone';
  readonly kick: 'owner' | 'rightsHolders' | 'everyone';
  readonly mute: 'owner' | 'rightsHolders';
  readonly ban: 'owner' | 'rightsHolders';
  readonly isMuted: boolean;
  readonly isChooserBlocked: boolean;
  readonly chatResumesAt: number;
  readonly group: RoomGroup | undefined;
}

export const NO_VISIT: RoomVisit = {
  phase: 'outside',
  roomId: 0,
  details: undefined,
  refusal: undefined,
  hasTriedPassword: false,
};

export const DEFAULT_APPEARANCE: RoomAppearance = {
  floor: '111',
  wallpaper: '201',
  landscape: '1.1',
  hasHiddenWalls: false,
  wallThickness: 0,
  floorThickness: 0,
};

export const STRICT_POLICIES: RoomPolicies = {
  trade: 'nobody',
  kick: 'rightsHolders',
  mute: 'owner',
  ban: 'owner',
  isMuted: false,
  isChooserBlocked: false,
  chatResumesAt: 0,
  group: undefined,
};

export interface Speech {
  readonly speaker: Avatar;
  readonly text: string;
  readonly volume: 'whisper' | 'talk' | 'shout';
  readonly gesture: number;
  readonly bubbleStyle: number;
  readonly bubbleWidth: BubbleWidth | undefined;
  readonly isNameHidden: boolean;
  readonly audienceNumber: number;
}

export type AvatarAct =
  | { readonly kind: 'expression'; readonly roomIndex: number; readonly expression: Expression }
  | { readonly kind: 'gesture'; readonly roomIndex: number; readonly gesture: string }
  | { readonly kind: 'number'; readonly roomIndex: number; readonly number: number }
  | { readonly kind: 'experience'; readonly roomIndex: number; readonly amount: number }
  | { readonly kind: 'habbicon'; readonly roomIndex: number; readonly habbiconId: number };

export type RoomChange =
  | AvatarAct
  | { readonly kind: 'cleared' }
  | { readonly kind: 'visit' }
  | { readonly kind: 'floorPlan' }
  | { readonly kind: 'surfaces' }
  | { readonly kind: 'rights' }
  | { readonly kind: 'policies' }
  | { readonly kind: 'visitors' }
  | { readonly kind: 'placementRefused'; readonly reason: PlacementRefusal }
  | { readonly kind: 'furniture'; readonly furniture: FurnitureReference }
  | { readonly kind: 'pickedUp'; readonly furniture: FurnitureReference; readonly playerId: number }
  | { readonly kind: 'avatar'; readonly roomIndex: number }
  | { readonly kind: 'speech'; readonly speech: Speech };

export type RoomRefusal = 'full' | 'banned' | 'blocked' | 'denied' | 'wrongPassword' | 'kicked';

export type PlacementRefusal = 'blocked' | 'petBlocked' | 'forbidden' | 'limited' | 'petsForbidden' | 'petsLimited';

interface RoomDetails {
  readonly name: string;
  readonly ownerName: string;
  readonly tags: readonly string[];
}

export interface RoomVisit {
  readonly phase: 'outside' | 'entering' | 'waitingAtDoor' | 'inside';
  readonly roomId: number;
  readonly details: RoomDetails | undefined;
  readonly refusal: RoomRefusal | undefined;
  readonly hasTriedPassword: boolean;
}
