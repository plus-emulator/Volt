import type { Expression, Speech } from '@volt/world';

export interface AvatarControls {
  readonly speak: (text: string, volume: Speech['volume']) => void;
  readonly showTyping: (isTyping: boolean) => void;
  readonly express: (expression: Expression) => void;
  readonly dance: (danceNumber: number) => void;
  readonly changePosture: (isSitting: boolean) => void;
  readonly dropCarriedItem: () => void;
}
