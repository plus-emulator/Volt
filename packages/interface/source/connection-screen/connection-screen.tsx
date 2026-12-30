import { createSignal, Errored, lazy, Loading, Show } from 'solid-js';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';
import { useWording, type Wording } from '../window-texts.tsx';

const ConnectionAlert = lazy(() => import('./connection-alert.tsx'), { export: 'ConnectionAlert' });

export type ConnectionStatus =
  | 'connecting'
  | 'signedIn'
  | 'refused'
  | 'silent'
  | 'ended'
  | 'unreachable'
  | 'banned'
  | 'elsewhere'
  | 'idle'
  | 'closed'
  | 'maintenance';

interface ConnectionMessage {
  readonly title: Wording;
  readonly explanation: string;
}

const CONNECTION_MESSAGES: Readonly<Partial<Record<ConnectionStatus, ConnectionMessage>>> = {
  refused: { title: 'Your login has expired', explanation: 'Open the hotel from the website again.' },
  silent: {
    title: 'The hotel stopped answering',
    explanation: 'Check your internet connection, then open the hotel from the website again.',
  },
  ended: {
    title: { key: 'disconnected.logged_out' },
    explanation: 'Perhaps you signed in somewhere else. To play here, open the hotel from the website again.',
  },
  unreachable: {
    title: 'The hotel cannot be reached',
    explanation: 'It may be restarting. Open the hotel from the website again in a few minutes.',
  },
  banned: {
    title: { key: 'disconnected.just_banned' },
    explanation: 'You cannot play in the hotel until the ban ends.',
  },
  elsewhere: {
    title: { key: 'disconnected.concurrent_login' },
    explanation: 'The hotel is open in another window. To play here, open the hotel from the website again.',
  },
  idle: { title: { key: 'disconnected.idle' }, explanation: 'To play again, open the hotel from the website.' },
  closed: {
    title: { key: 'disconnected.hotel_closed' },
    explanation: 'Open the hotel from the website again when it opens.',
  },
  maintenance: {
    title: { key: 'disconnected.maintenance' },
    explanation: 'The hotel is closed for maintenance. Open the hotel from the website again in a few minutes.',
  },
};

interface ConnectionScreenProps {
  readonly status: ConnectionStatus;
  readonly waitingLines: readonly string[];
  readonly logoutUrl: string | undefined;
}

export const ConnectionScreen = (props: ConnectionScreenProps) => {
  const [isAlertClosed, setIsAlertClosed] = createSignal(false);
  const write = useWording();
  const message = () => CONNECTION_MESSAGES[props.status];
  const title = () => write(message()?.title ?? '') || undefined;
  const loadingScreen = () => (
    <LoadingScreen
      title={title()}
      explanation={message()?.explanation}
      hasPhoto
      waitingLines={props.waitingLines}
      logoutUrl={props.logoutUrl}
    />
  );
  return (
    <Show when={!isAlertClosed() && message()} fallback={loadingScreen()}>
      {(shown) => (
        <Errored fallback={loadingScreen}>
          <Loading fallback={<LoadingScreen hasPhoto waitingLines={props.waitingLines} />}>
            <ConnectionAlert
              title={write(shown().title)}
              explanation={shown().explanation}
              onClose={() => setIsAlertClosed(true)}
            />
          </Loading>
        </Errored>
      )}
    </Show>
  );
};
