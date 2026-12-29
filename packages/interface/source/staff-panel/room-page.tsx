import type { RoomRecord } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { ClosingForm } from './closing-form.tsx';
import { FactList } from '../fact-list/fact-list.tsx';
import { RoomTextForm } from './room-text-form.tsx';
import type { StaffPageProps } from './staff-page-props.ts';
import styles from './staff-panel.module.css';

interface RoomPageProps extends StaffPageProps {
  readonly id: number;
  readonly record: RoomRecord | undefined;
}

const listFacts = (record: RoomRecord): Readonly<Record<string, string | number>> => ({
  Name: record.name,
  ...(record.description && { Description: record.description }),
  ...(record.tags.length > 0 && { Tags: record.tags.join(', ') }),
  Owner: `${record.owner.name}, ${record.isOwnerInside ? 'inside' : 'not inside'}`,
  Visitors: record.visitorCount,
});

export const RoomPage = (props: RoomPageProps) => {
  const { commands, desk } = props.controls.staff;
  const isInside = followSource(
    props.controls.room,
    ({ visit }) => visit.phase === 'inside' && visit.roomId === props.id,
  );
  const canAddress = () => isInside() && props.controls.player.permissions.has('moderation.caution');
  return (
    <div class={styles['page']}>
      <Show
        when={props.record}
        fallback={<p class={styles['text']}>The hotel describes and closes only rooms that somebody is in.</p>}
      >
        {(record) => <FactList facts={listFacts(record())} />}
      </Show>
      <div class={styles['buttons']}>
        <Show when={!isInside()}>
          <PushButton onPress={() => props.onEnterRoom(props.id)}>Enter</PushButton>
        </Show>
        <Show when={props.record}>
          {(record) => <PushButton onPress={() => commands.inspectPlayer(record().owner.id)}>Owner</PushButton>}
        </Show>
        <PushButton onPress={() => commands.openRoomChat(props.id)}>Chat</PushButton>
      </div>
      <Show when={props.record}>
        <ClosingForm onClose={(closing) => commands.closeRoom(props.id, closing)} />
      </Show>
      <Show when={canAddress()}>
        <RoomTextForm readyTexts={desk.roomTexts} onSend={commands.addressRoom} />
      </Show>
    </div>
  );
};
