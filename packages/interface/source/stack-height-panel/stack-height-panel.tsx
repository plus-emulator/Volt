import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { HeightEditor } from './height-editor.tsx';

export const StackHeightPanel = (props: FurniturePanelProps<'contents' | 'room'>) => {
  const furniture = followFurniture(props);
  const text = useWindowTexts();
  return (
    <HeightEditor
      title={text('widget.custom.stack.height.title')}
      advice={text('widget.custom.stack.height.text')}
      height={furniture().position.z}
      furnitureId={props.furnitureId}
      controls={props.controls}
      onClose={props.onClose}
      onChange={(height) =>
        props.controls.contents.settings.changeStackHeight({ furnitureId: props.furnitureId, height })
      }
    />
  );
};
