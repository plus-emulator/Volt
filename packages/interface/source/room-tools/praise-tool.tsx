import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { RoomTool } from './room-tool.tsx';

export const PraiseTool = (props: { readonly controls: RoomReputationControls }) => {
  const readText = useFirstRoomTexts();
  const canRate = followSource(props.controls.reputation, (reputation) => reputation.canRate);
  return (
    <Show when={canRate()}>
      <RoomTool
        icon={<ArtIcon name="praise" title="+" />}
        title={readText('room.like.button.text')}
        onPress={props.controls.commands.praise}
      />
    </Show>
  );
};
