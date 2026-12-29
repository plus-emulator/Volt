import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import { RoomTool } from './room-tool.tsx';

export const PraiseTool = (props: { readonly controls: RoomReputationControls }) => {
  const canRate = followSource(props.controls.reputation, (reputation) => reputation.canRate);
  return (
    <Show when={canRate()}>
      <RoomTool icon={<ArtIcon name="praise" title="+" />} title="Like" onPress={props.controls.commands.praise} />
    </Show>
  );
};
