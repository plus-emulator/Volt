import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from './hotel-interface.tsx';

const ForumsPanel = lazy(() => import('../forums-panel/forums-panel.tsx'), { export: 'ForumsPanel' });

export const OpenForums = (props: HotelControls) => {
  const isOpen = followSource(props.groups.forums.forums, (forums) => forums.isOpen);
  return (
    <LoadedPanel when={isOpen()}>
      <ForumsPanel
        groups={props.groups}
        links={props.shop.links}
        onOpenProfile={props.profile.open}
        onReport={props.safety.reportWindow.open}
      />
    </LoadedPanel>
  );
};
