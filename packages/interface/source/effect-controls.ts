import type { Effects } from '@volt/world';

interface EffectCommands {
  readonly start: (effectId: number) => void;
  readonly wear: (effectId: number) => void;
  readonly takeOff: () => void;
}

export interface EffectControls {
  readonly effects: Effects;
  readonly commands: EffectCommands;
  readonly locateIcon: (effectId: number) => string;
  readonly loadTitles: () => Promise<ReadonlyMap<string, string>>;
}
