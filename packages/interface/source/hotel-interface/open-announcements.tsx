import type { Cinematic } from '@volt/world';
import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import type { ProgressControls } from '../progress-controls.ts';

const AnnouncementList = lazy(() => import('../announcement-list/announcement-list.tsx'), {
  export: 'AnnouncementList',
});

interface OpenAnnouncementsProps {
  readonly announcements: AnnouncementControls;
  readonly badges: BadgeControls;
  readonly cinematic: Cinematic;
  readonly progress: ProgressControls;
}

export const OpenAnnouncements = (props: OpenAnnouncementsProps) => {
  const shown = followSource(props.announcements.announcements, (announcements) => announcements.shown);
  return (
    <LoadedPanel when={shown().length > 0}>
      <AnnouncementList
        shown={shown()}
        controls={props.announcements}
        badges={props.badges}
        cinematic={props.cinematic}
        progress={props.progress}
      />
    </LoadedPanel>
  );
};
