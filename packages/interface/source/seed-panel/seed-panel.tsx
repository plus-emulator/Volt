import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describePlantRarity } from '../describe-plant-rarity.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { loadPanelArt } from '../panel-art.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

export const SeedPanel = (props: LivePanelProps) => {
  loadPanelArt('alert', 'seed');
  const seed = followFurniture(props);
  const rarity = () => seed().properties.get('rarity');
  const plant = (): void => {
    props.controls.contents.consumeFurniture(props.furnitureId);
    props.onClose();
  };
  return (
    <QuestionPanel
      title="Plant the seed"
      look="product"
      picture={
        <>
          <ArtIcon name="seed-ground" title="" />
          <ArtIcon name="seed-plant" title="" />
        </>
      }
      warning="You can use it only once."
      refusal="Cancel"
      consent="Plant it"
      onRefuse={props.onClose}
      onConsent={plant}
    >
      The seed grows into a monster plant.
      {rarity() && ` Its rarity is: ${describePlantRarity(Number(rarity()))}.`}
    </QuestionPanel>
  );
};
