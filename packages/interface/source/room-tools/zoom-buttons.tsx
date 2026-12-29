import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { RoomZoom } from '../room-view.ts';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';

export const ZoomButtons = (props: { readonly zoom: RoomZoom }) => (
  <>
    <ToolbarButton
      icon={<ArtIcon name="zoom-out" title="−" />}
      title="Zoom out"
      isDisabled={!props.zoom.canChange(-1)}
      onPress={() => props.zoom.change(-1)}
    />
    <ToolbarButton
      icon={<ArtIcon name="zoom-in" title="+" />}
      title="Zoom in"
      isDisabled={!props.zoom.canChange(1)}
      onPress={() => props.zoom.change(1)}
    />
  </>
);
