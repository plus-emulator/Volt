import type { NavigatorRefusal, RoomListing, RoomVisit } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { NavigatorRefusalCard } from '../navigator-alert/navigator-refusal-card.tsx';
import { forgetPress } from '../panel/press-point.ts';
import { PasswordPanel } from './password-panel.tsx';
import { RefusalCard } from './refusal-card.tsx';
import { RingPanel } from './ring-panel.tsx';

interface EntryPanelProps {
  readonly lockedRoom: RoomListing | undefined;
  readonly navigatorRefusal: NavigatorRefusal | undefined;
  readonly navigation: NavigatorControls;
  readonly visit: RoomVisit;
}

const closeWith = (leave: () => void) => (): void => {
  forgetPress();
  leave();
};

export const EntryPanel = (props: EntryPanelProps) => {
  const { enterRoom, forgetRefusal, leaveDoor, leaveRoom } = props.navigation;
  const visitedName = () => props.visit.details?.name ?? '';
  return (
    <Switch>
      <Match when={props.navigatorRefusal}>
        {(refusal) => <NavigatorRefusalCard refusal={refusal()} navigation={props.navigation} />}
      </Match>
      <Match when={props.lockedRoom} keyed>
        {(room) =>
          room.access === 'password' ? (
            <PasswordPanel
              roomName={room.name}
              isRetry={false}
              onTry={(password) => enterRoom(room.id, password)}
              onClose={closeWith(leaveDoor)}
            />
          ) : (
            <RingPanel
              roomName={room.name}
              stage="locked"
              onRing={() => enterRoom(room.id, '')}
              onClose={closeWith(leaveDoor)}
            />
          )
        }
      </Match>
      <Match when={props.visit.phase === 'waitingAtDoor'}>
        <RingPanel roomName={visitedName()} stage="waiting" onClose={closeWith(leaveRoom)} />
      </Match>
      <Match when={props.visit.refusal === 'denied'}>
        <RingPanel roomName={visitedName()} stage="unanswered" onClose={closeWith(forgetRefusal)} />
      </Match>
      <Match when={props.visit.refusal === 'wrongPassword'}>
        <PasswordPanel
          roomName={visitedName()}
          isRetry={props.visit.hasTriedPassword}
          onTry={(password) => enterRoom(props.visit.roomId, password)}
          onClose={closeWith(forgetRefusal)}
        />
      </Match>
      <Match when={props.visit.refusal}>
        {(refusal) => <RefusalCard refusal={refusal()} onClose={forgetRefusal} />}
      </Match>
    </Switch>
  );
};
