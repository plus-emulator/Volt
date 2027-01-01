import { canShareTile } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { HeightEditor } from './height-editor.tsx';

export const WalkHeightPanel = (props: FurniturePanelProps<'contents' | 'room'>) => {
  const furniture = followFurniture(props);
  const text = useWindowTexts();
  const change = (height: number, isShared: boolean): void =>
    props.controls.contents.settings.changeWalkHeight({ furnitureId: props.furnitureId, height }, isShared);
  return (
    <HeightEditor
      title={text('widget.custom.walk.height.title')}
      advice={text('widget.custom.walk.height.text')}
      height={furniture().position.z}
      furnitureId={props.furnitureId}
      controls={props.controls}
      onClose={props.onClose}
      onChange={(height) => change(height, canShareTile(furniture()))}
    >
      <CheckField
        title={text('widget.custom.multiwalk_mode.text')}
        isChecked={canShareTile(furniture())}
        onChange={(isShared) => change(furniture().position.z, isShared)}
      />
    </HeightEditor>
  );
};
