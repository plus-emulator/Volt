import { createSignal, Errored, lazy, Loading, Show } from 'solid-js';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';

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
  readonly title: string;
  readonly explanation: string;
}

const CONNECTION_MESSAGES: Readonly<Partial<Record<ConnectionStatus, ConnectionMessage>>> = {
  refused: { title: 'Your login has expired', explanation: 'Open the hotel from the website again.' },
  silent: {
    title: 'The hotel stopped answering',
    explanation: 'Check your internet connection, then open the hotel from the website again.',
  },
  ended: {
    title: 'You were signed out',
    explanation: 'Perhaps you signed in somewhere else. To play here, open the hotel from the website again.',
  },
  unreachable: {
    title: 'The hotel cannot be reached',
    explanation: 'It may be restarting. Open the hotel from the website again in a few minutes.',
  },
  banned: { title: 'You were banned', explanation: 'You cannot play in the hotel until the ban ends.' },
  elsewhere: {
    title: 'You signed in somewhere else',
    explanation: 'The hotel is open in another window. To play here, open the hotel from the website again.',
  },
  idle: { title: 'You were away too long', explanation: 'To play again, open the hotel from the website.' },
  closed: { title: 'The hotel is closed', explanation: 'Open the hotel from the website again when it opens.' },
  maintenance: {
    title: 'Maintenance break',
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
  const message = () => CONNECTION_MESSAGES[props.status];
  const loadingScreen = () => (
    <LoadingScreen {...message()} hasPhoto waitingLines={props.waitingLines} logoutUrl={props.logoutUrl} />
  );
  return (
    <Show when={!isAlertClosed() && message()} fallback={loadingScreen()}>
      {(shown) => (
        <Errored fallback={loadingScreen}>
          <Loading fallback={loadingScreen()}>
            <ConnectionAlert {...shown()} onClose={() => setIsAlertClosed(true)} />
          </Loading>
        </Errored>
      )}
    </Show>
  );
};
