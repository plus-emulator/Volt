import { type Element as SolidElement } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PanelCall } from '../panel/panel-call.ts';
import type { PanelOpening } from '../panel-names.ts';

interface OpenPanelProps {
  readonly opening: PanelOpening | undefined;
  readonly children: SolidElement | (() => SolidElement);
}

export const OpenPanel = (props: OpenPanelProps) => (
  <PanelCall value={() => props.opening}>
    <LoadedPanel when={props.opening}>{props.children}</LoadedPanel>
  </PanelCall>
);
