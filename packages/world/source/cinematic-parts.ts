import type { Fade } from './fade.ts';
import type { HolderReference } from './holder.ts';
import type { Position } from './movement.ts';

export interface CinematicRules {
  readonly canWalk: boolean;
  readonly canChat: boolean;
  readonly canSkip: boolean;
  readonly canClickAvatars: boolean;
  readonly canClickFurniture: boolean;
  readonly hasRoomChat: boolean;
}

export type CinematicAim =
  | { readonly kind: 'follow'; readonly holder: HolderReference }
  | {
      readonly kind: 'move';
      readonly holder: HolderReference;
      readonly position: Position;
      readonly progress: Fade;
    };

export type ScreenEffectName = 'damage' | 'poison' | 'dizziness' | 'flash' | 'healing' | 'shock' | 'lowHealth' | 'blur';

export interface ScreenEffect {
  readonly name: ScreenEffectName;
  readonly strength: Fade;
  readonly startedAt: number;
  readonly endsAt: number;
  readonly hasShake: boolean;
}

export interface EffectOrder {
  readonly name: ScreenEffectName;
  readonly strength: number;
  readonly milliseconds: number;
  readonly hasShake: boolean;
}

export interface DarknessOrder {
  readonly depth: number;
  readonly radius: number;
  readonly edge: number;
  readonly isFlat: boolean;
  readonly litHolders: 'none' | 'target' | 'near';
  readonly target: HolderReference | undefined;
  readonly milliseconds: number;
}

export interface Darkness extends Pick<DarknessOrder, 'isFlat' | 'litHolders' | 'target'> {
  readonly depth: Fade;
  readonly radius: Fade;
  readonly edge: Fade;
}

export interface SpeechCard {
  readonly speechId: number;
  readonly speaker: HolderReference;
  readonly text: string;
  readonly isTyped: boolean;
  readonly isOnRight: boolean;
  readonly closesAfter: number | undefined;
  readonly canContinueAfter: number | undefined;
}

export type SpeechEnding = 'continued' | 'timedOut' | 'speakerGone';
