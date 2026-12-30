import { createMemo, Loading } from 'solid-js';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';

const ECOTRON_CLASS = 'ecotron_box';

export const RecyclerBoxPanel = (props: LivePanelProps) => {
  const readText = useWindowTexts();
  const furniture = followFurniture(props);
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const finder = createMemo(() => props.controls.contents.loadFurnitureFinder());
  const box = () => (finder()(ECOTRON_CLASS)?.typeId === furniture().typeId ? 'ecotronbox' : 'furnimaticbox');
  const isOwn = () => furniture().ownerId === props.controls.player.details?.id;
  return (
    <QuestionPanel
      title={readText(`widget.furni.${box()}.title`)}
      look="product"
      picture={
        <Loading>
          <img src={describer()({ kind: 'floor', typeId: furniture().typeId }).iconUrl} alt="" />
        </Loading>
      }
      refusal={readText('generic.close')}
      consent={readText(`widget.furni.${box()}.open`)}
      isDisabled={!isOwn()}
      onRefuse={props.onClose}
      onConsent={() => props.controls.contents.openGift(props.furnitureId, '')}
    >
      {furniture().state}
    </QuestionPanel>
  );
};
