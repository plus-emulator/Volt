import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import { RoomTool } from './room-tool.tsx';

interface PraiseToolProps {
  readonly roomId: number;
  readonly controls: RoomReputationControls;
}

export const PraiseTool = (props: PraiseToolProps) => {
  const readText = useFirstRoomTexts();
  const [praisedRoomId, setPraisedRoomId] = createSignal<number>();
  const canRate = followSource(props.controls.reputation, (reputation) => reputation.canRate);
  const isPraised = () => praisedRoomId() === props.roomId;
  const praise = (): void => {
    setPraisedRoomId(props.roomId);
    props.controls.commands.praise();
  };
  return (
    <Show when={canRate() || isPraised()}>
      <RoomTool
        landmark="praise"
        icon={<ArtIcon name="praise" title="+" />}
        title={readText('room.like.button.text')}
        isDisabled={isPraised()}
        onPress={praise}
      />
    </Show>
  );
};
