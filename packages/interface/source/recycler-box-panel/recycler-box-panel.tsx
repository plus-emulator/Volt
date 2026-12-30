import { createMemo, Loading } from 'solid-js';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { loadPanelArt } from '../panel-art.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

export const RecyclerBoxPanel = (props: LivePanelProps) => {
  loadPanelArt('alert');
  const furniture = followFurniture(props);
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const isOwn = () => furniture().ownerId === props.controls.player.details?.id;
  return (
    <QuestionPanel
      title="Recycled furniture"
      look="product"
      picture={
        <Loading>
          <img src={describer()({ kind: 'floor', typeId: furniture().typeId }).iconUrl} alt="" />
        </Loading>
      }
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
