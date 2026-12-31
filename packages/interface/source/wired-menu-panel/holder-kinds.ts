import { FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER } from '@volt/world';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';

interface HolderKind {
  readonly holder: number;
  readonly icon: string;
  readonly textKey: WiredTextKey;
}

const CONTEXT_HOLDER = -20;

export const INSPECTED_KINDS: readonly HolderKind[] = [
  { holder: FURNITURE_HOLDER, icon: 'wired-holder-furni', textKey: 'wiredfurni.params.sourcetype.furni' },
  { holder: PLAYER_HOLDER, icon: 'wired-holder-user', textKey: 'wiredfurni.params.sourcetype.users' },
  { holder: ROOM_HOLDER, icon: 'wired-holder-global', textKey: 'wiredfurni.params.sourcetype.global' },
];

export const HOLDER_KINDS: readonly HolderKind[] = [
  ...INSPECTED_KINDS,
  { holder: CONTEXT_HOLDER, icon: 'wired-holder-context', textKey: 'wiredfurni.params.sourcetype.context' },
];
