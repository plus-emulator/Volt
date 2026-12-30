import { dynamic } from '@solidjs/web';
import type { Announcement } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { type AlertDescription, AlertCard } from './alert-card.tsx';
import { describeVerdict } from './describe-safety-news.ts';
import { describeMessage } from './describe-message.ts';
import { NewsCard } from './news-card.tsx';

export type AlertContent = Extract<Announcement, { readonly kind: 'closing' | 'message' | 'reportAnswered' }>;

interface OpenAlertProps {
  readonly alert: AlertContent;
  readonly controls: AnnouncementControls;
  readonly onClose: () => void;
}

const isNews = (alert: AlertContent): boolean => alert.kind === 'message' && alert.topic !== '';

export const OpenAlert = (props: OpenAlertProps) => {
  const describe = async (alert: AlertContent): Promise<AlertDescription> => {
    if (alert.kind === 'closing') {
      return { title: 'The hotel is closing', text: `The hotel closes in ${alert.minutes} minutes.` };
    }
    if (alert.kind === 'reportAnswered') {
      return { title: 'Your report was answered', text: describeVerdict(alert.verdict) };
    }
    return describeMessage(alert, props.controls);
  };
  const Card = dynamic(() => (isNews(props.alert) ? NewsCard : AlertCard));
  const description = createMemo(() => describe(props.alert));
  return (
    <Loading>
      <Show when={description()} keyed>
        {(shown) => <Card links={props.controls.links} description={shown} onClose={props.onClose} />}
      </Show>
    </Loading>
  );
};
