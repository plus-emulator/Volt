import type { NewRoom } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';

interface OngoingCreation {
  readonly canStart: Accessor<boolean>;
  readonly notice: Accessor<string>;
  readonly start: (room: NewRoom) => void;
}

const ANSWER_TIMEOUT_MILLISECONDS = 5000;
const NAME_HINT = 'A name has 3 to 25 letters.';
const UNANSWERED_MESSAGE = 'The hotel did not create this room. Try another name or floor plan.';

export const createCreation = ({ createRoom, navigator }: NavigatorControls): OngoingCreation => {
  const [isWaiting, setIsWaiting] = createSignal(false);
  const [hint, setHint] = createSignal(NAME_HINT);
  const limit = followSource(navigator, (source) => source.ownRoomLimit);
  const isLimited = () => limit()?.isReached === true;
  const notice = () =>
    isLimited() ? `You already have ${limit()?.most} rooms, the most you can have. Delete one first.` : hint();
  let answerTimer: ReturnType<typeof setTimeout> | undefined;

  const start = (room: NewRoom): void => {
    setIsWaiting(true);
    setHint('Creating your room…');
    answerTimer = setTimeout(() => {
      setIsWaiting(false);
      setHint(UNANSWERED_MESSAGE);
    }, ANSWER_TIMEOUT_MILLISECONDS);
    createRoom(room);
  };

  onCleanup(() => clearTimeout(answerTimer));
  return { canStart: () => !isWaiting() && !isLimited(), notice, start };
};
