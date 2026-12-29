import type { Announcement } from '@volt/world';
import { For, lazy } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import styles from './announcement-list.module.css';
import { AnnouncementNotice, type ShownNotice } from './announcement-notice.tsx';
import { isFadingMessage } from './is-fading-message.ts';
import type { AlertContent } from './open-alert.tsx';

const OpenAlert = lazy(() => import('./open-alert.tsx'), { export: 'OpenAlert' });

interface AnnouncementListProps {
  readonly shown: readonly Announcement[];
  readonly controls: AnnouncementControls;
  readonly badges: BadgeControls;
  readonly progress: ProgressControls;
}

const ALERT_KINDS: ReadonlySet<Announcement['kind']> = new Set(['closing', 'reportAnswered']);

const isNotice = (announcement: Announcement): announcement is ShownNotice =>
  announcement.kind === 'message' ? isFadingMessage(announcement) : !ALERT_KINDS.has(announcement.kind);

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
              progress={props.progress}
              onFade={() => dismiss(notice)}
            />
          )}
        </For>
      </div>
      <LoadedPanel when={firstAlert()} isKeyed>
        {(alert) => <OpenAlert alert={alert()} controls={props.controls} onClose={() => dismiss(alert())} />}
      </LoadedPanel>
    </>
  );
};
