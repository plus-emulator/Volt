import type { HotelBan } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { describeDate } from '../describe-date.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { FirstRoomTextKey } from '../window-text-keys/first-room-text-keys.ts';
import type { ConnectionEnding } from './connection-screen.tsx';
import { UNREACHABLE_MESSAGE } from './unreachable-message.ts';

interface ConnectionMessage {
  readonly title: string | { readonly key: FirstRoomTextKey };
  readonly explanation: string;
}

const PLAY_AGAIN = 'To play again, open the hotel from the website.';

const CONNECTION_MESSAGES: Readonly<Record<ConnectionEnding, ConnectionMessage>> = {
  refused: { title: 'Your login has expired', explanation: 'Open the hotel from the website again.' },
  silent: {
    title: 'The hotel stopped answering',
    explanation: 'Check your internet connection, then open the hotel from the website again.',
  },
  ended: {
    title: { key: 'disconnected.generic' },
    explanation: 'Perhaps you signed in somewhere else. To play here, open the hotel from the website again.',
  },
  unreachable: UNREACHABLE_MESSAGE,
  banned: {
    title: { key: 'disconnected.just_banned' },
    explanation: 'You cannot play in the hotel until the ban ends.',
  },
  elsewhere: {
    title: { key: 'disconnected.concurrent_login' },
    explanation: 'The hotel is open in another window. To play here, open the hotel from the website again.',
  },
  signedOut: { title: { key: 'disconnected.logged_out' }, explanation: PLAY_AGAIN },
  idle: { title: { key: 'disconnected.idle' }, explanation: PLAY_AGAIN },
  closed: {
    title: { key: 'disconnected.hotel_closed' },
    explanation: 'Open the hotel from the website again when it opens.',
  },
  maintenance: {
    title: { key: 'disconnected.maintenance' },
    explanation: 'The hotel is closed for maintenance. Open the hotel from the website again in a few minutes.',
  },
};

interface EndedScreenProps {
  readonly ending: ConnectionEnding;
  readonly logoutUrl: string | undefined;
  readonly ban: HotelBan | undefined;
}

const describeBan = (ban: HotelBan, readText: (key: FirstRoomTextKey) => string): string => {
  if ('message' in ban) return ban.message;
  const ending = ban.endsAt ? `${readText('login.banned.until')} ${describeDate(ban.endsAt)}` : '';
  const reason = ban.reason === '' ? '' : `${readText('login.banned.reason')} ${ban.reason}`;
  return [ending, reason].filter((part) => part !== '').join(' ');
};

export const EndedScreen = (props: EndedScreenProps) => {
  const [isAlertClosed, setIsAlertClosed] = createSignal(false);
  const readText = useFirstRoomTexts();
  const message = () => CONNECTION_MESSAGES[props.ending];
  const title = () => {
    const { title: words } = message();
    return typeof words === 'string' ? words : readText(words.key);
  };
  const explanation = () =>
    (props.ending === 'banned' && props.ban && describeBan(props.ban, readText)) || message().explanation;
  return (
    <Show
      when={isAlertClosed()}
      fallback={
        <ModalCard title={title()} text={explanation()} onClose={() => setIsAlertClosed(true)}>
          {(close) => <PushButton onPress={close}>OK</PushButton>}
        </ModalCard>
      }
    >
      <LoadingScreen title={title()} explanation={explanation()} hasPhoto logoutUrl={props.logoutUrl} />
    </Show>
  );
};
