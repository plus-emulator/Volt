import { type Announcement, isAlert, isNotice } from '@volt/world';
import { createSignal, lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { NoticeColumn } from './notice-column.tsx';

const ClubGiftCard = lazy(() => import('./club-gift-card.tsx'), { export: 'ClubGiftCard' });
const DailyMessagesPanel = lazy(() => import('./daily-messages-panel.tsx'), { export: 'DailyMessagesPanel' });
const RequirementCard = lazy(() => import('../requirement-card/requirement-card.tsx'), { export: 'RequirementCard' });
const OpenAlerts = lazy(() => import('./open-alerts.tsx'), { export: 'OpenAlerts' });

interface AnnouncementListProps {
  readonly shown: readonly Announcement[];
  readonly controls: Pick<
    HotelControls,
    'announcements' | 'badges' | 'campaigns' | 'effects' | 'links' | 'locateImage' | 'progress' | 'wiredRoom'
  >;
}

export const AnnouncementList = (props: AnnouncementListProps) => {
  const { dismiss } = props.controls.announcements.commands;
  const [isGiftPutOff, setIsGiftPutOff] = createSignal(false);
  const clubGifts = () => !isGiftPutOff() && props.shown.find(({ kind }) => kind === 'clubGiftsReady');
  const dailyMessages = () => props.shown.find((announcement) => announcement.kind === 'dailyMessages');
  const missed = () => props.shown.find((announcement) => announcement.kind === 'requirementMissed');
  return (
    <>
      <NoticeColumn notices={props.shown.filter(isNotice)} controls={props.controls} onFade={dismiss}>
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
      <LoadedPanel when={missed()} isKeyed>
        {(news) => (
          <RequirementCard requirement={news().requirement} controls={props.controls} onClose={() => dismiss(news())} />
        )}
      </LoadedPanel>
      <LoadedPanel when={props.shown.some(isAlert)}>
        <OpenAlerts shown={props.shown} controls={props.controls} />
      </LoadedPanel>
    </>
  );
};
