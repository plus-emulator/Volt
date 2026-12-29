import { AnnouncementList } from '../announcement-list/announcement-list.tsx';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import type { ProgressControls } from '../progress-controls.ts';

interface OpenAnnouncementsProps {
  readonly announcements: AnnouncementControls;
  readonly badges: BadgeControls;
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
        progress={props.progress}
      />
    </LoadedPanel>
  );
};
