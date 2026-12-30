import type { Announcement, Cinematic } from '@volt/world';
import { createSignal, lazy } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import type { ShownNotice } from './announcement-notice.tsx';
import type { AlertContent } from './describe-alert.ts';
import { isFadingMessage } from './is-fading-message.ts';
import { NoticeColumn } from './notice-column.tsx';

const ClubGiftCard = lazy(() => import('./club-gift-card.tsx'), { export: 'ClubGiftCard' });
const DailyMessagesPanel = lazy(() => import('./daily-messages-panel.tsx'), { export: 'DailyMessagesPanel' });
const OpenAlert = lazy(() => import('./open-alert.tsx'), { export: 'OpenAlert' });

interface AnnouncementListProps {
  readonly shown: readonly Announcement[];
  readonly controls: AnnouncementControls;
  readonly badges: BadgeControls;
  readonly cinematic: Cinematic;
  readonly progress: ProgressControls;
}

const ALERT_KINDS: ReadonlySet<Announcement['kind']> = new Set([
  'closing',
  'questExpired',
  'refused',
  'renamed',
  'reportAnswered',
  'reportSent',
  'serverFailed',
  'tradeCancelled',
  'wiredReward',
]);
const WINDOW_KINDS: ReadonlySet<Announcement['kind']> = new Set(['clubGiftsReady', 'dailyMessages']);

const isAlert = (announcement: Announcement): announcement is AlertContent =>
  announcement.kind === 'message' ? !isFadingMessage(announcement) : ALERT_KINDS.has(announcement.kind);

const isNotice = (announcement: Announcement): announcement is ShownNotice =>
  !isAlert(announcement) && !WINDOW_KINDS.has(announcement.kind);

export const AnnouncementList = (props: AnnouncementListProps) => {
  const { dismiss } = props.controls.announcements;
  const [isGiftPutOff, setIsGiftPutOff] = createSignal(false);
  const clubGifts = () => !isGiftPutOff() && props.shown.find(({ kind }) => kind === 'clubGiftsReady');
  const dailyMessages = () => props.shown.find((announcement) => announcement.kind === 'dailyMessages');
  const firstAlert = () => props.shown.find(isAlert);
  return (
    <>
      <NoticeColumn
        notices={props.shown.filter(isNotice)}
        controls={props.controls}
        badges={props.badges}
        cinematic={props.cinematic}
        progress={props.progress}
        onFade={dismiss}
      >
        <LoadedPanel when={clubGifts()}>
          {(gifts) => (
            <ClubGiftCard
              links={props.controls.links}
              onPutOff={() => setIsGiftPutOff(true)}
              onClose={() => dismiss(gifts())}
            />
          )}
        </LoadedPanel>
      </NoticeColumn>
      <LoadedPanel when={dailyMessages()} isKeyed>
        {(messages) => <DailyMessagesPanel texts={messages().texts} onClose={() => dismiss(messages())} />}
      </LoadedPanel>
      <LoadedPanel when={firstAlert()} isKeyed>
        {(alert) => <OpenAlert alert={alert()} controls={props.controls} onClose={() => dismiss(alert())} />}
      </LoadedPanel>
    </>
  );
};
