import type { RoomVisit } from '@volt/world';
import { type Accessor, createEffect, createSignal } from 'solid-js';
import type { PanelName, PanelRequest } from './panel-names.ts';

interface PanelSources {
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly visit: RoomVisit;
}

interface OpenPanels {
  readonly openPanels: Accessor<ReadonlySet<PanelName>>;
  readonly open: (name: PanelName) => void;
  readonly toggle: (name: PanelName) => void;
}

const NAVIGATOR_ONLY: ReadonlySet<PanelName> = new Set(['navigator']);

export const createOpenPanels = (props: PanelSources): OpenPanels => {
  const [openPanels, setOpenPanels] = createSignal<ReadonlySet<PanelName>>((panels) =>
    props.visit.phase === 'outside' ? new Set(panels) : new Set(panels).difference(NAVIGATOR_ONLY),
  );
  const open = (name: PanelName): void => {
    setOpenPanels((panels) => new Set(panels).add(name));
  };
  createEffect(props.panelRequest, (request) => {
    if (request) open(request.name);
  });
  return {
    openPanels,
    open,
    toggle: (name) => {
      setOpenPanels((panels) => panels.symmetricDifference(new Set([name])));
    },
  };
};
