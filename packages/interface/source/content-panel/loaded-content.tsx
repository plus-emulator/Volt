import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { createContentFinder, type PanelContent } from './create-content-finder.ts';

const FurniturePanels = lazy(() => import('../furniture-panels/furniture-panels.tsx'), { export: 'FurniturePanels' });
const WorkbenchPanel = lazy(() => import('../workbench-panel/workbench-panel.tsx'), { export: 'WorkbenchPanel' });

export interface ContentPanelProps {
  readonly content: PanelContent;
  readonly controls: HotelControls;
  readonly canBuild: boolean;
}

export const LoadedContent = (props: ContentPanelProps) => {
  const find = createContentFinder(() => props.content);
  return (
    <>
      <LoadedPanel when={find('workbench')}>
        {(workbench) => <WorkbenchPanel workbench={workbench()} controls={props.controls} />}
      </LoadedPanel>
      <LoadedPanel when={find('panel')}>
        {(panel) => (
          <FurniturePanels
            content={panel()}
            controls={props.controls}
            canBuild={props.canBuild}
            onClose={props.controls.contents.close}
          />
        )}
      </LoadedPanel>
    </>
  );
};
