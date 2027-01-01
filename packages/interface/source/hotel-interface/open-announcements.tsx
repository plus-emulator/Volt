import { Show } from 'solid-js';
import { AnnouncementList } from '../announcement-list/announcement-list.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';

export const OpenAnnouncements = (props: { readonly controls: HotelControls }) => {
  const shown = followSource(props.controls.announcements.announcements, (announcements) => announcements.shown);
  return (
    <Show when={shown().length > 0}>
      <AnnouncementList
        shown={shown()}
        controls={props.controls.announcements}
        badges={props.controls.badges}
        cinematic={props.controls.wiredRoom.snapshot.cinematic}
      />
    </Show>
  );
};
