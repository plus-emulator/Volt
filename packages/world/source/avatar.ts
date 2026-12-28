import type { Movement } from './movement.ts';

export type Posture = 'stand' | 'walk' | 'sit' | 'lay';

export interface AvatarPlacement extends Movement {
  readonly posture: Posture;
  readonly postureHeight: number;
  readonly petPosture: string;
  readonly headRotation: number;
  readonly bodyRotation: number;
}

export interface Avatar extends AvatarPlacement {
  readonly kind: 'player' | 'pet' | 'bot';
  readonly roomIndex: number;
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly danceNumber: number;
  readonly effectNumber: number;
  readonly carriedItemId: number;
  readonly isAsleep: boolean;
  readonly isTyping: boolean;
}

export interface Expression {
  readonly name: 'wave' | 'kiss' | 'laugh' | 'respect' | 'sign';
  readonly signNumber: number | undefined;
}
