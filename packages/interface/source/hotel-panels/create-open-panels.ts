import type { RoomVisit } from '@volt/world';
import { type Accessor, createEffect, createSignal } from 'solid-js';
import type { PanelName, PanelRequest } from './panel-buttons.tsx';

interface PanelSources {
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly visit: RoomVisit;
}

interface OpenPanels {
  readonly openPanels: Accessor<ReadonlySet<PanelName>>;
  readonly toggle: (name: PanelName) => void;
}

const NAVIGATOR_ONLY: ReadonlySet<PanelName> = new Set(['navigator']);

export const createOpenPanels = (props: PanelSources): OpenPanels => {
  const [openPanels, setOpenPanels] = createSignal<ReadonlySet<PanelName>>((panels) =>
    props.visit.phase === 'outside' ? new Set(panels).add('navigator') : new Set(panels).difference(NAVIGATOR_ONLY),
  );
  createEffect(props.panelRequest, (request) => {
    if (request) setOpenPanels((panels) => new Set(panels).add(request.name));
  });
  return {
    openPanels,
    toggle: (name) => {
      setOpenPanels((panels) => panels.symmetricDifference(new Set([name])));
    },
  };
};
