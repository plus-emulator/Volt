import { createMemo, Loading } from 'solid-js';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

export const OneTimeUsePanel = (props: LivePanelProps) => {
  const furniture = followFurniture(props);
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const consume = (): void => {
    props.controls.contents.consumeFurniture(props.furnitureId);
    props.onClose();
  };
  return (
    <QuestionPanel title="Use it once" refusal="Keep it" consent="Use it" onRefuse={props.onClose} onConsent={consume}>
      Use <Loading fallback="this">{describer()({ kind: 'floor', typeId: furniture().typeId }).title}</Loading>? It
      leaves the room for good and you keep what is inside.
    </QuestionPanel>
  );
};
