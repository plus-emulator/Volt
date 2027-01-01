import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const ForumsPanel = lazy(() => import('../forums-panel/forums-panel.tsx'), { export: 'ForumsPanel' });

export const OpenForums = (props: { readonly controls: HotelControls }) => (
  <LoadedPanel when={props.controls.groups.forums.forumWindow.isOpen()}>
    <ForumsPanel
      groups={props.controls.groups}
      links={props.controls.catalogue.links}
      onOpenProfile={props.controls.profile.open}
      onReport={props.controls.safety.reportWindow.open}
    />
  </LoadedPanel>
);
