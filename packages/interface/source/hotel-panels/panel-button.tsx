import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { type IconPlace, ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import type { FirstRoomTextKey } from '../window-text-keys/first-room-text-keys.ts';
import type { PanelName, ToolbarToggles } from '../panel-names.ts';

interface PanelButtonProps {
  readonly name: PanelName;
  readonly iconAt: IconPlace;
  readonly titleKey: FirstRoomTextKey;
  readonly toggles: ToolbarToggles;
  readonly isWaiting?: boolean;
  readonly children?: SolidElement;
}

export const PanelButton = (props: PanelButtonProps) => {
  const readText = useFirstRoomTexts();
  return (
    <ToolbarButton
      icon={<ArtIcon name={props.name} title="" />}
      iconAt={props.iconAt}
      title={readText(props.titleKey)}
      flightGoal={props.name === 'inventory' ? 'inventory' : undefined}
      isPressed={props.toggles.openPanels.has(props.name)}
      isWaiting={props.isWaiting}
      onApproach={() => props.toggles.onApproach(props.name)}
      onPress={() => props.toggles.onToggle(props.name)}
    >
      {props.children}
    </ToolbarButton>
  );
};
