import { type Element as SolidElement, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PanelCall } from '../panel/panel-call.ts';
import type { PanelOpening } from './panel-names.ts';

interface OpenedPanelProps {
  readonly opening: PanelOpening | undefined;
  readonly children: SolidElement;
}

export const OpenedPanel = (props: OpenedPanelProps) => (
  <PanelCall value={() => props.opening}>
    <LoadedPanel>
      <Show when={props.opening}>{props.children}</Show>
    </LoadedPanel>
  </PanelCall>
);
