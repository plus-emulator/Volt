import { createContext, type Element as SolidElement, useContext } from 'solid-js';
import { InterfacePart } from '../interface-part/interface-part.tsx';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PanelCall } from '../panel/panel-call.ts';
import type { PanelName, PanelOpening } from '../panel-names.ts';

interface OpenPanelProps {
  readonly name: PanelName;
  readonly opening: PanelOpening | undefined;
  readonly children: SolidElement;
}

export const PanelCloser = createContext<(name: PanelName) => void>(() => undefined);

export const OpenPanel = (props: OpenPanelProps) => {
  const closePanel = useContext(PanelCloser);
  return (
    <PanelCall value={() => props.opening}>
      <LoadedPanel when={props.opening}>
        <InterfacePart name={props.name} section={props.opening?.section} onClose={() => closePanel(props.name)}>
          {props.children}
        </InterfacePart>
      </LoadedPanel>
    </PanelCall>
  );
};
