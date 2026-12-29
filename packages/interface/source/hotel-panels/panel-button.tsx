import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { type IconPlace, ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import type { PanelName, PanelToggles } from './panel-names.ts';

interface PanelButtonProps {
  readonly name: PanelName;
  readonly iconAt: IconPlace;
  readonly title: string;
  readonly toggles: PanelToggles;
  readonly children?: SolidElement;
}

export const PanelButton = (props: PanelButtonProps) => (
  <ToolbarButton
    icon={<ArtIcon name={props.name} title={props.title} />}
    iconAt={props.iconAt}
    title={props.title}
    isPressed={props.toggles.openPanels.has(props.name)}
    onPress={() => props.toggles.onToggle(props.name)}
  >
    {props.children}
  </ToolbarButton>
);
