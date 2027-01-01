import { type Announcement, type Cinematic, isAlert, isNotice } from '@volt/world';
import { createSignal, lazy } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { NoticeColumn } from './notice-column.tsx';

const ClubGiftCard = lazy(() => import('./club-gift-card.tsx'), { export: 'ClubGiftCard' });
const DailyMessagesPanel = lazy(() => import('./daily-messages-panel.tsx'), { export: 'DailyMessagesPanel' });
const OpenAlerts = lazy(() => import('./open-alerts.tsx'), { export: 'OpenAlerts' });

interface AnnouncementListProps {
  readonly shown: readonly Announcement[];
  readonly controls: AnnouncementControls;
  readonly badges: BadgeControls;
  readonly cinematic: Cinematic;
}

export const AnnouncementList = (props: AnnouncementListProps) => {
  const { dismiss } = props.controls.announcements;
  const [isGiftPutOff, setIsGiftPutOff] = createSignal(false);
  const clubGifts = () => !isGiftPutOff() && props.shown.find(({ kind }) => kind === 'clubGiftsReady');
  const dailyMessages = () => props.shown.find((announcement) => announcement.kind === 'dailyMessages');
  return (
    <>
      <NoticeColumn
        notices={props.shown.filter(isNotice)}
        controls={props.controls}
        badges={props.badges}
        cinematic={props.cinematic}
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
      <LoadedPanel when={props.shown.some(isAlert)}>
        <OpenAlerts shown={props.shown} controls={props.controls} />
      </LoadedPanel>
    </>
  );
};
