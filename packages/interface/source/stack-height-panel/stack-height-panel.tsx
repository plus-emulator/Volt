import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { HeightEditor } from './height-editor.tsx';

export const StackHeightPanel = (props: LivePanelProps) => {
  const furniture = followFurniture(props);
  return (
    <HeightEditor
      title="Stack height"
      advice="Furniture you place on this tile stands at this height."
      height={furniture().position.z}
      furnitureId={props.furnitureId}
      controls={props.controls}
      canBuild={props.canBuild}
      onClose={props.onClose}
      onChange={(height) =>
        props.controls.contents.settings.changeStackHeight({ furnitureId: props.furnitureId, height })
      }
    />
  );
};
