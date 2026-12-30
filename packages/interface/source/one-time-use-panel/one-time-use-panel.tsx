import { createMemo, Loading } from 'solid-js';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { loadPanelArt } from '../panel-art.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

export const OneTimeUsePanel = (props: LivePanelProps) => {
  loadPanelArt('alert');
  const furniture = followFurniture(props);
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const description = () => describer()({ kind: 'floor', typeId: furniture().typeId });
  const consume = (): void => {
    props.controls.contents.consumeFurniture(props.furnitureId);
    props.onClose();
  };
  return (
    <QuestionPanel
      title="Use it once"
      look="product"
      picture={
        <Loading>
          <img src={description().iconUrl} alt="" />
        </Loading>
      }
      warning="You can use it only once."
      refusal="Cancel"
      consent="Use it"
      onRefuse={props.onClose}
      onConsent={consume}
    >
      Use <Loading fallback="this">{description().title}</Loading>? It leaves the room and you keep what is inside.
    </QuestionPanel>
  );
};
