import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

export const RecyclerBoxPanel = (props: LivePanelProps) => {
  const furniture = followFurniture(props);
  const isOwn = () => furniture().ownerId === props.controls.player.details?.id;
  return (
    <QuestionPanel
      title="Recycled furniture"
      refusal="Close"
      consent="Open the box"
      isDisabled={!isOwn()}
      onRefuse={props.onClose}
      onConsent={() => props.controls.contents.openGift(props.furnitureId, '')}
    >
      The recycler made this box{furniture().state ? ` on ${furniture().state}` : ''}. Its owner can open it.
    </QuestionPanel>
  );
};
