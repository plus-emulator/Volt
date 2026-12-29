import { lazy, Loading, Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import type { ProgressControls } from '../progress-controls.ts';

const AnnouncementList = lazy(() => import('../announcement-list/announcement-list.tsx'), {
  export: 'AnnouncementList',
});

interface ShownAnnouncementsProps {
  readonly announcements: AnnouncementControls;
  readonly badges: BadgeControls;
  readonly progress: ProgressControls;
}

export const ShownAnnouncements = (props: ShownAnnouncementsProps) => {
  const shown = followSource(props.announcements.announcements, (announcements) => announcements.shown);
  return (
    <Loading>
      <Show when={shown().length > 0}>
        <AnnouncementList
          shown={shown()}
          controls={props.announcements}
          badges={props.badges}
          progress={props.progress}
        />
      </Show>
    </Loading>
  );
};
