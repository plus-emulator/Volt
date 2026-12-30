import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { HeightEditor } from './height-editor.tsx';

export const StackHeightPanel = (props: LivePanelProps) => {
  const furniture = followFurniture(props);
  const text = useWindowTexts();
  return (
    <HeightEditor
      title={text('widget.custom.stack.height.title')}
      advice={text('widget.custom.stack.height.text')}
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
