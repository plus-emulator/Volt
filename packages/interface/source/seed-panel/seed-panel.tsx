import { describePlantRarity } from '../describe-plant-rarity.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

export const SeedPanel = (props: LivePanelProps) => {
  const seed = followFurniture(props);
  const rarity = () => seed().properties.get('rarity');
  const plant = (): void => {
    props.controls.contents.consumeFurniture(props.furnitureId);
    props.onClose();
  };
  return (
    <QuestionPanel
      title="Plant the seed"
      refusal="Keep it"
      consent="Plant it"
      onRefuse={props.onClose}
      onConsent={plant}
    >
      Plant this seed here? It is used up and becomes a monster plant.
      {rarity() && ` Its rarity is: ${describePlantRarity(Number(rarity()))}.`}
    </QuestionPanel>
  );
};
