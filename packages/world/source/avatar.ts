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
  readonly isAsleep: boolean;
  readonly isTyping: boolean;
  readonly isJumping: boolean;
  readonly isRidden: boolean;
  readonly canBreed: boolean;
  readonly arenaPose: ArenaPose | undefined;
}

export interface Expression {
  readonly name: 'wave' | 'kiss' | 'laugh' | 'respect' | 'sixSeven' | 'sign';
  readonly signNumber: number | undefined;
}

export const findPlayerAvatar = (avatars: ReadonlyMap<number, Avatar>, accountId: number): Avatar | undefined =>
  avatars.values().find((avatar) => avatar.kind === 'player' && avatar.accountId === accountId);
