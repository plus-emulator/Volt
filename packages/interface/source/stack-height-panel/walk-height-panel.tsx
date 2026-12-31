import { canShareTile } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { HeightEditor } from './height-editor.tsx';

export const WalkHeightPanel = (props: LivePanelProps) => {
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
      canBuild={props.canBuild}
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
