import type { HotelBan } from '@volt/world';
import { Errored, lazy, Loading, Show } from 'solid-js';
import { LoadingScreen } from '../loading-screen/loading-screen.tsx';
import { UNREACHABLE_MESSAGE } from './unreachable-message.ts';

const EndedScreen = lazy(() => import('./ended-screen.tsx'), { export: 'EndedScreen' });

export type ConnectionEnding =
  | 'refused'
  | 'silent'
  | 'ended'
  | 'signedOut'
  | 'unreachable'
  | 'banned'
  | 'elsewhere'
  | 'idle'
  | 'closed'
  | 'maintenance';

export type ConnectionStatus = 'connecting' | 'signedIn' | ConnectionEnding;

interface ConnectionScreenProps {
  readonly status: ConnectionStatus;
  readonly waitingLines: readonly string[];
  readonly logoutUrl: string | undefined;
  readonly ban: HotelBan | undefined;
}

export const ConnectionScreen = (props: ConnectionScreenProps) => {
  const ending = () => (props.status === 'connecting' || props.status === 'signedIn' ? undefined : props.status);
  const waitingScreen = () => <LoadingScreen hasPhoto waitingLines={props.waitingLines} />;
  return (
    <Show when={ending()} fallback={waitingScreen()}>
      {(shown) => (
        <Errored fallback={() => <LoadingScreen {...UNREACHABLE_MESSAGE} hasPhoto logoutUrl={props.logoutUrl} />}>
          <Loading fallback={waitingScreen()}>
            <EndedScreen ending={shown()} ban={props.ban} logoutUrl={props.logoutUrl} />
          </Loading>
        </Errored>
      )}
    </Show>
  );
};
