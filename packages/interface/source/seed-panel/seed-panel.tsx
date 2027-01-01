import { createMemo } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { loadPanelArt } from '../panel-art.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';

export const SeedPanel = (props: FurniturePanelProps<'building' | 'contents' | 'room'>) => {
  loadPanelArt('seed');
  const readText = useWindowTexts();
  const seed = followFurniture(props);
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const title = () => describer()({ kind: 'floor', typeId: seed().typeId }).title;
  const plant = (): void => {
    props.controls.contents.consumeFurniture(props.furnitureId);
    props.onClose();
  };
  return (
    <QuestionPanel
      title={readText('useproduct.widget.title.plant_seed', { name: title() })}
      look="product"
      hasWideConsent
      picture={
        <>
          <ArtIcon name="seed-ground" title="" />
          <ArtIcon name="seed-plant" title="" />
        </>
      }
      warning={readText('useproduct.widget.info.plant_seed')}
      refusal={readText('useproduct.widget.cancel')}
      consent={readText('useproduct.widget.plant_seed')}
      onRefuse={props.onClose}
      onConsent={plant}
    >
      {readText('useproduct.widget.text.plant_seed', { productName: title() })}
    </QuestionPanel>
  );
};
