import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';

const AnnouncementList = lazy(() => import('../announcement-list/announcement-list.tsx'), {
  export: 'AnnouncementList',
});

interface ShownAnnouncementsProps {
  readonly announcements: AnnouncementControls;
  readonly badges: BadgeControls;
  readonly progress: ProgressControls;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const ShownAnnouncements = (props: ShownAnnouncementsProps) => {
  const shown = followSource(props.announcements.announcements, (announcements) => announcements.shown);
  return (
    <LoadedPanel>
      <Show when={shown().length > 0}>
        <AnnouncementList
          shown={shown()}
          controls={props.announcements}
          badges={props.badges}
          progress={props.progress}
          loadPortrait={props.loadPortrait}
        />
      </Show>
    </LoadedPanel>
  );
};
