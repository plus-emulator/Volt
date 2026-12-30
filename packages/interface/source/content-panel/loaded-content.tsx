import type { FurnitureContent } from '@volt/world';
import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { RoomControls } from '../room-controls.ts';
import { createContentFinder } from './create-content-finder.ts';

const GroupFurnitureMenu = lazy(() => import('../group-furniture-menu/group-furniture-menu.tsx'), {
  export: 'GroupFurnitureMenu',
});
const LivePanels = lazy(() => import('../live-panels/live-panels.tsx'), { export: 'LivePanels' });
const WorkbenchPanel = lazy(() => import('../workbench-panel/workbench-panel.tsx'), { export: 'WorkbenchPanel' });

export interface ContentPanelProps {
  readonly content: FurnitureContent;
  readonly controls: RoomControls;
  readonly canBuild: boolean;
  readonly onEnterRoom: (roomId: number) => void;
}

export const LoadedContent = (props: ContentPanelProps) => {
  const { close } = props.controls.contents.contents;
  const find = createContentFinder(() => props.content);
  return (
    <>
      <LoadedPanel when={find('groupFurniture')}>
        {(furniture) => (
          <GroupFurnitureMenu furniture={furniture()} controls={props.controls} onEnterRoom={props.onEnterRoom} />
        )}
      </LoadedPanel>
      <LoadedPanel when={find('workbench')}>
        {(workbench) => <WorkbenchPanel workbench={workbench()} controls={props.controls} />}
      </LoadedPanel>
      <LoadedPanel when={find('live')}>
        {(live) => <LivePanels content={live()} controls={props.controls} canBuild={props.canBuild} onClose={close} />}
      </LoadedPanel>
    </>
  );
};
