import type { Announcement } from '@volt/world';
import { For, Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';

import styles from './announcement-list.module.css';
import { AnnouncementNotice, type NoticeContent } from './announcement-notice.tsx';
import { isFadingMessage } from './describe-message.ts';
import { type AlertContent, OpenAlert } from './open-alert.tsx';

interface AnnouncementListProps {
  readonly shown: readonly Announcement[];
  readonly controls: AnnouncementControls;
  readonly badges: BadgeControls;
}

const isNotice = (announcement: Announcement): announcement is NoticeContent =>
  announcement.kind === 'message' ? isFadingMessage(announcement) : announcement.kind !== 'closing';

const isAlert = (announcement: Announcement): announcement is AlertContent => !isNotice(announcement);

export const AnnouncementList = (props: AnnouncementListProps) => {
  const { dismiss } = props.controls.announcements;
  const firstAlert = () => props.shown.find(isAlert);
  return (
    <>
      <div class={styles['notices']}>
        <For each={props.shown.filter(isNotice)}>
          {(notice) => (
            <AnnouncementNotice
              notice={notice}
              controls={props.controls}
              badges={props.badges}
              onFade={() => dismiss(notice)}
            />
          )}
        </For>
      </div>
      <Show when={firstAlert()} keyed>
        {(alert) => <OpenAlert alert={alert} controls={props.controls} onClose={() => dismiss(alert)} />}
      </Show>
    </>
  );
};
