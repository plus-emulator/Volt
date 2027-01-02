import type { Accessor } from 'solid-js';

export interface UpdateNotice {
  readonly isReady: boolean;
  readonly pluginNames: readonly string[];
}

export interface UpdateControls {
  readonly notice: Accessor<UpdateNotice | undefined>;
  readonly onClose: () => void;
  readonly onReload: (() => void) | undefined;
}
