import type { RoomRefusal } from '@volt/world';
import { Show } from 'solid-js';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { NavigatorAlert } from '../navigator-alert/navigator-alert.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface RefusalCardProps {
  readonly refusal: RoomRefusal;
  readonly onClose: () => void;
}

interface RefusalTexts {
  readonly title: string;
  readonly text: string;
}

const NO_ENTRY_TITLE = 'Cannot Enter Room!';
const REFUSAL_TEXTS: Readonly<Record<RoomRefusal, RefusalTexts>> = {
  full: { title: NO_ENTRY_TITLE, text: 'Sorry, the room you tried to enter is full.' },
  banned: {
    title: 'You are banned from this room.',
    text: 'Sorry, but the owner of this room has banned you. You cannot enter this room.',
  },
  blocked: {
    title: 'Blocked by owner.',
    text: 'Sorry, but the owner of this room has blocked you. You cannot enter this room.',
  },
  denied: { title: NO_ENTRY_TITLE, text: 'No answer.' },
  kicked: { title: 'Notice!', text: 'You were kicked out of the room.' },
  wrongPassword: { title: NO_ENTRY_TITLE, text: 'Wrong password.' },
};

const STOPPED_ENTRIES: ReadonlySet<RoomRefusal> = new Set(['full', 'banned', 'blocked']);

export const RefusalCard = (props: RefusalCardProps) => (
  <Show
    when={STOPPED_ENTRIES.has(props.refusal)}
    fallback={
      <ModalCard look="alert" {...REFUSAL_TEXTS[props.refusal]} onClose={props.onClose}>
        {(close) => <PushButton onPress={close}>Close</PushButton>}
      </ModalCard>
    }
  >
    <NavigatorAlert {...REFUSAL_TEXTS[props.refusal]} onClose={props.onClose} />
  </Show>
);
