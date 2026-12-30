import { type Announcement, type Cinematic, isBlockingAlert, isNotice } from '@volt/world';
import { createSignal, lazy } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { NoticeColumn } from './notice-column.tsx';

const ClubGiftCard = lazy(() => import('./club-gift-card.tsx'), { export: 'ClubGiftCard' });
const DailyMessagesPanel = lazy(() => import('./daily-messages-panel.tsx'), { export: 'DailyMessagesPanel' });
const OpenAlert = lazy(() => import('./open-alert.tsx'), { export: 'OpenAlert' });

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
  const reward = () => props.shown.find((announcement) => announcement.kind === 'wiredReward');
  const firstAlert = () => props.shown.find(isBlockingAlert);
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
      <LoadedPanel when={reward()}>
        {(result) => <OpenAlert alert={result()} controls={props.controls} onClose={() => dismiss(result())} />}
      </LoadedPanel>
      <LoadedPanel when={firstAlert()} isKeyed>
        {(alert) => <OpenAlert alert={alert()} controls={props.controls} onClose={() => dismiss(alert())} />}
      </LoadedPanel>
    </>
  );
};
