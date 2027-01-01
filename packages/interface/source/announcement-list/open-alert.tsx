import { type Alert, isPlayOnAlert } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { AlertCard } from './alert-card.tsx';
import { describeAlert } from './describe-alert.ts';
import { NewsCard } from './news-card.tsx';
import type { HotelControls } from '../hotel-controls.ts';

interface OpenAlertProps {
  readonly alert: Alert;
  readonly controls: Pick<HotelControls, 'announcements' | 'links'>;
  readonly onClose: () => void;
}

const isNews = (alert: Alert): boolean => alert.kind === 'message' && alert.topic !== '';

export const OpenAlert = (props: OpenAlertProps) => {
  const description = createMemo(() => describeAlert(props.alert.kind, props.alert, props.controls.announcements));
  return (
    <Loading>
      <Show when={description()}>
        {(shown) => (
          <Show when={isNews(props.alert) ? NewsCard : AlertCard} keyed>
            {(Card) => (
              <Card
                links={props.controls.links}
                description={shown()}
                canPlayOn={isPlayOnAlert(props.alert)}
                onClose={props.onClose}
              />
            )}
          </Show>
        )}
      </Show>
    </Loading>
  );
};
