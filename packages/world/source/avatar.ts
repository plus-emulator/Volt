import type { BotMenuChoice } from './bot-menu.ts';
import type { Movement } from './movement.ts';

export type Posture = 'stand' | 'walk' | 'sit' | 'lay';

export interface ArenaPose {
  readonly activity: 'standing' | 'running' | 'throwing' | 'making' | 'stunned';
  readonly startedAt: number;
  readonly isShielded: boolean;
}

export interface AvatarPlacement extends Movement {
  readonly posture: Posture;
  readonly postureHeight: number;
  readonly canStandUp: boolean;
  readonly petPosture: string;
  readonly headRotation: number;
  readonly bodyRotation: number;
  readonly rightsLevel: number;
  readonly isRoomGroupMember: boolean;
}

export interface Avatar extends AvatarPlacement {
  readonly kind: 'player' | 'pet' | 'bot';
  readonly roomIndex: number;
  readonly accountId: number;
  readonly owner: { readonly id: number; readonly name: string } | undefined;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly motto: string;
  readonly groupId: number;
  readonly groupName: string;
  readonly achievementScore: number;
  readonly badgeRank: number | undefined;
  readonly danceNumber: number;
  readonly effectNumber: number;
  readonly effectDelay: number;
  readonly carriedItemId: number;
  readonly isBlocked: boolean;
  readonly isOwn: boolean;
  readonly isAsleep: boolean;
  readonly isTyping: boolean;
  readonly isJumping: boolean;
  readonly isRidden: boolean;
  readonly hasSaddle: boolean;
  readonly canBreed: boolean;
  readonly canRevive: boolean;
  readonly hasBreedingPermission: boolean;
  readonly petLevel: number;
  readonly plantRarity: number;
  readonly arenaPose: ArenaPose | undefined;
  readonly botMenu: readonly BotMenuChoice[];
}

type AvatarIdentity = 'accountId' | 'figure' | 'kind' | 'name' | 'roomIndex';
type AvatarStance = 'bodyRotation' | 'headRotation' | 'position';

export const PLAIN_AVATAR: Omit<Avatar, AvatarIdentity | AvatarStance> = {
  owner: undefined,
  gender: '',
  motto: '',
  groupId: 0,
  groupName: '',
  achievementScore: 0,
  badgeRank: undefined,
  danceNumber: 0,
  effectNumber: 0,
  effectDelay: 0,
  carriedItemId: 0,
  isBlocked: false,
  isOwn: false,
  isAsleep: false,
  isTyping: false,
  isJumping: false,
  isRidden: false,
  hasSaddle: false,
  canBreed: false,
  canRevive: false,
  hasBreedingPermission: false,
  petLevel: 0,
  plantRarity: 0,
  arenaPose: undefined,
  botMenu: [],
  step: undefined,
  posture: 'stand',
  postureHeight: 0,
  canStandUp: false,
  petPosture: '',
  rightsLevel: 0,
  isRoomGroupMember: false,
};

export interface Expression {
  readonly name: 'wave' | 'kiss' | 'laugh' | 'respect' | 'sixSeven' | 'sign';
  readonly signNumber: number | undefined;
}

export const findPlayerAvatar = (avatars: ReadonlyMap<number, Avatar>, accountId: number): Avatar | undefined =>
  avatars.values().find((avatar) => avatar.kind === 'player' && avatar.accountId === accountId);
