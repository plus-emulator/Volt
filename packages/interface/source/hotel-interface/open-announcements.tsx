import type { Cinematic } from '@volt/world';
import { Show } from 'solid-js';
import { AnnouncementList } from '../announcement-list/announcement-list.tsx';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';

interface OpenAnnouncementsProps {
  readonly announcements: AnnouncementControls;
  readonly badges: BadgeControls;
  readonly cinematic: Cinematic;
}

export const OpenAnnouncements = (props: OpenAnnouncementsProps) => {
  const shown = followSource(props.announcements.announcements, (announcements) => announcements.shown);
  return (
    <Show when={shown().length > 0}>
      <AnnouncementList
        shown={shown()}
        controls={props.announcements}
        badges={props.badges}
        cinematic={props.cinematic}
      />
    </Show>
  );
};
