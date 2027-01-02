import type { RoomRefusal } from '@volt/world';
import { Show } from 'solid-js';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { NavigatorAlert } from '../navigator-alert/navigator-alert.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface RefusalCardProps {
  readonly refusal: RoomRefusal;
  readonly onClose: () => void;
}

interface RefusalTexts {
  readonly title: WindowTextKey;
  readonly text: WindowTextKey;
}

const NO_ENTRY_TITLE = 'navigator.guestroomfull.title';
const REFUSAL_TEXTS: Readonly<Record<RoomRefusal, RefusalTexts>> = {
  full: { title: NO_ENTRY_TITLE, text: 'navigator.guestroomfull.text' },
  banned: { title: 'navigator.banned.title', text: 'navigator.banned.text' },
  blocked: { title: 'navigator.blocked.title', text: 'navigator.blocked.text' },
  denied: { title: NO_ENTRY_TITLE, text: 'navigator.doorbell.no.answer' },
  kicked: { title: 'generic.alert.title', text: 'room.error.kicked' },
  queueClosed: { title: 'room.queue.error.title', text: 'room.queue.error.na' },
  queueFailed: { title: 'room.queue.error.title', text: 'room.queue.error.generic' },
  queueFull: { title: 'room.queue.error.title', text: 'room.queue.error.queue_full' },
  wrongPassword: { title: NO_ENTRY_TITLE, text: 'navigator.password.retryinfo' },
};

const STOPPED_ENTRIES: ReadonlySet<RoomRefusal> = new Set(['full', 'banned', 'blocked']);

export const RefusalCard = (props: RefusalCardProps) => {
  const readText = useWindowTexts();
  const title = () => readText(REFUSAL_TEXTS[props.refusal].title);
  const text = () => readText(REFUSAL_TEXTS[props.refusal].text);
  return (
    <Show
      when={STOPPED_ENTRIES.has(props.refusal)}
      fallback={
        <ModalCard title={title()} text={text()} onClose={props.onClose}>
          {(close) => <PushButton onPress={close}>{readText('generic.ok')}</PushButton>}
        </ModalCard>
      }
    >
      <NavigatorAlert title={title()} text={text()} onClose={props.onClose} />
    </Show>
  );
};
