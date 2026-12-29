import { canWalkUnder } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { HeightEditor } from './height-editor.tsx';

export const WalkHeightPanel = (props: LivePanelProps) => {
  const furniture = followFurniture(props);
  const change = (height: number, hasPassage: boolean): void =>
    props.controls.contents.settings.changeWalkHeight({ furnitureId: props.furnitureId, height }, hasPassage);
  return (
    <HeightEditor
      title="Walk height"
      advice="Avatars on this tile walk at this height."
      height={furniture().position.z}
      furnitureId={props.furnitureId}
      controls={props.controls}
      canBuild={props.canBuild}
      onClose={props.onClose}
      onChange={(height) => change(height, canWalkUnder(furniture()))}
    >
      <CheckField
        title="Avatars can also walk below it"
        isChecked={canWalkUnder(furniture())}
        onChange={(hasPassage) => change(furniture().position.z, hasPassage)}
      />
    </HeightEditor>
  );
};
