import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const ForumsPanel = lazy(() => import('../forums-panel/forums-panel.tsx'), { export: 'ForumsPanel' });

export const OpenForums = (props: {
  readonly controls: Pick<HotelControls, 'groups' | 'links' | 'openHelpPage' | 'profile' | 'safety'>;
}) => (
  <LoadedPanel when={props.controls.groups.forums.forumWindow.isOpen()}>
    <ForumsPanel controls={props.controls} />
  </LoadedPanel>
);
