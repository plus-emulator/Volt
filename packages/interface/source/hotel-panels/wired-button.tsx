import type { RoomVisit } from '@volt/world';
import { type Component, type ComponentProps, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import type { PanelToggles } from './panel-names.ts';

interface WiredButtonProps extends PanelToggles {
  readonly button: Component<ComponentProps<typeof ToolbarButton>>;
  readonly preferences: PreferenceControls;
  readonly visit: RoomVisit;
  readonly wiredMenu: WiredMenuControls;
}

export const WiredButton = (props: WiredButtonProps) => {
  const canReadWired = followSource(props.wiredMenu.wired, ({ canRead }) => canRead);
  const hasWiredMenu = followSource(props.preferences.preferences, ({ wired }) => wired.hasWiredMenu);
  return (
    <Show when={props.visit.phase === 'inside' && canReadWired() && hasWiredMenu()}>
      <props.button
        icon={<ArtIcon name="wired" title="Wired" />}
        iconAt={[2, 2]}
        title="Wired"
        isPressed={props.openPanels.has('wired')}
        onPress={() => props.onToggle('wired')}
      />
    </Show>
  );
};
