import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';

export const TrailButtons = (props: { readonly navigation: NavigatorControls }) => {
  const { enterRoom, trail } = props.navigation;
  const previousId = followSource(trail, (source) => source.previousId);
  const nextId = followSource(trail, (source) => source.nextId);
  return (
    <>
      <ToolbarButton
        icon={<ArtIcon name="previous-room" title="◀" />}
        title="Previous room"
        isDisabled={previousId() === undefined}
        onPress={() => enterRoom(previousId() ?? 0)}
      />
      <ToolbarButton
        icon={<ArtIcon name="next-room" title="▶" />}
        title="Next room"
        isDisabled={nextId() === undefined}
        onPress={() => enterRoom(nextId() ?? 0)}
      />
    </>
  );
};
