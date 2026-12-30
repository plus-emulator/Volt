import { dynamic } from '@solidjs/web';
import { createMemo, Loading, Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { AlertCard } from './alert-card.tsx';
import { type AlertContent, describeAlert } from './describe-alert.ts';
import { NewsCard } from './news-card.tsx';

interface OpenAlertProps {
  readonly alert: AlertContent;
  readonly controls: AnnouncementControls;
  readonly onClose: () => void;
}

const isNews = (alert: AlertContent): boolean => alert.kind === 'message' && alert.topic !== '';

export const OpenAlert = (props: OpenAlertProps) => {
  const Card = dynamic(() => (isNews(props.alert) ? NewsCard : AlertCard));
  const description = createMemo(() => describeAlert(props.alert.kind, props.alert, props.controls));
  return (
    <Loading>
      <Show when={description()} keyed>
        {(shown) => <Card links={props.controls.links} description={shown} onClose={props.onClose} />}
      </Show>
    </Loading>
  );
};
