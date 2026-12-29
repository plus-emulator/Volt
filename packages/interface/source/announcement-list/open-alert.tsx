import type { Announcement } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { isWebAddress } from '../is-web-address.ts';
import { type AlertDescription, AlertCard } from './alert-card.tsx';
import { describeVerdict } from './describe-safety-news.ts';
import { describeMessage } from './describe-message.ts';

export type AlertContent = Extract<Announcement, { readonly kind: 'closing' | 'message' | 'reportAnswered' }>;

interface OpenAlertProps {
  readonly alert: AlertContent;
  readonly controls: AnnouncementControls;
  readonly onClose: () => void;
}

export const OpenAlert = (props: OpenAlertProps) => {
  const describe = async (alert: AlertContent): Promise<AlertDescription> => {
    if (alert.kind === 'closing') {
      return { title: 'The hotel is closing', text: `The hotel closes in ${alert.minutes} minutes.`, link: undefined };
    }
    if (alert.kind === 'reportAnswered') {
      return { title: 'Your report was answered', text: describeVerdict(alert.verdict), link: undefined };
    }
    const { linkTitle, linkUrl } = alert;
    return {
      ...describeMessage(alert, await props.controls.loadMessageTexts()),
      link: isWebAddress(linkUrl) ? { url: linkUrl, title: linkTitle || 'Read more' } : undefined,
    };
  };
  const description = createMemo(() => describe(props.alert));
  return (
    <Loading>
      <Show when={description()} keyed>
        {(shown) => <AlertCard description={shown} onClose={props.onClose} />}
      </Show>
    </Loading>
  );
};
