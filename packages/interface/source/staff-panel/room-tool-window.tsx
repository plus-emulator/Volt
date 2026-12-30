import type { RoomClosing, RoomRecord } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-tool-window.module.css';
import type { StaffPageProps } from './staff-page-props.ts';
import { StaffTextField } from './staff-text-field.tsx';
import { openStaffWindow } from './open-staff-window.ts';

interface RoomToolWindowProps extends StaffPageProps {
  readonly id: number;
  readonly record: RoomRecord | undefined;
}

const ROOM_TOOL_RULES: WindowRules = { size: [240, 417], place: [10, 10], margins: [25, 6, 7] };
const NOTHING_CHOSEN: RoomClosing = { isLocking: false, isRenaming: false, isKicking: false };

const RoomFacts = (props: RoomToolWindowProps & { readonly record: RoomRecord }) => (
  <>
    <div class={[styles['box'], styles['room']]}>
      <b class={styles['name']}>{props.record.name}</b>
      <span class={styles['description']}>{props.record.description}</span>
      <span class={styles['tags']}>
        Tags: <span>{props.record.tags.join(', ')}</span>
      </span>
    </div>
    <dl class={[styles['box'], styles['facts']]}>
      <dt>Room owner:</dt>
      <dd>
        <button type="button" onClick={() => openStaffWindow(props.controls.staff, 'player', props.record.owner.id)}>
          {props.record.owner.name}
        </button>
      </dd>
      <dt>Users in room:</dt>
      <dd>{props.record.visitorCount}</dd>
      <dt>Owner in room:</dt>
      <dd>{props.record.isOwnerInside ? 'Yes' : 'No'}</dd>
      <dt>Has event:</dt>
      <dd>{props.record.hasEvent ? 'Yes' : 'No'}</dd>
    </dl>
  </>
);

interface ClosingChecksProps {
  readonly closing: RoomClosing;
  readonly onChange: (part: Partial<RoomClosing>) => void;
}

const ClosingChecks = (props: ClosingChecksProps) => (
  <div class={[styles['box'], styles['actions']]}>
    <CheckField
      title="Kick users out of the room (automatically stops the event)"
      isChecked={props.closing.isKicking}
      onChange={(isKicking) => props.onChange({ isKicking })}
    />
    <CheckField
      title="Change room lock to doorbell"
      isChecked={props.closing.isLocking}
      onChange={(isLocking) => props.onChange({ isLocking })}
    />
    <CheckField
      title="Change room name to 'Inappropriate to hotel management'"
      isChecked={props.closing.isRenaming}
      onChange={(isRenaming) => props.onChange({ isRenaming })}
    />
  </div>
);

const RoomActions = (props: RoomToolWindowProps) => {
  const { commands, desk } = props.controls.staff;
  const [closing, setClosing] = createSignal(NOTHING_CHOSEN);
  const [text, setText] = createSignal('');
  const isInside = followSource(
    props.controls.room,
    ({ visit }) => visit.phase === 'inside' && visit.roomId === props.id,
  );
  const canAddress = () => isInside() && props.controls.player.permissions.has('moderation.caution');
  const isClosing = () => Object.values(closing()).includes(true);
  const change = (part: Partial<RoomClosing>): void => {
    setClosing((previous) => ({ ...previous, ...part }));
  };
  const send = (tone: 'caution' | 'message'): void => {
    if (isClosing()) commands.closeRoom(props.id, closing());
    if (canAddress()) commands.addressRoom(tone, text().trim());
    setClosing(NOTHING_CHOSEN);
    setText('');
  };
  const isSendDisabled = () => text().trim() === '' || !(isClosing() || canAddress());
  return (
    <>
      <ClosingChecks closing={closing()} onChange={change} />
      <div class={styles['message']}>
        <StaffTextField
          hint="Type a mandatory message to the users in this text box."
          text={text()}
          readyTexts={desk.roomTexts}
          onChange={setText}
        />
      </div>
      <div class={styles['send']}>
        <PushButton isDisabled={isSendDisabled()} onPress={() => send('caution')}>
          Send Caution
        </PushButton>
        <PushButton isDisabled={isSendDisabled()} onPress={() => send('message')}>
          Send message
        </PushButton>
      </div>
    </>
  );
};

export const RoomToolWindow = (props: RoomToolWindowProps) => {
  const { windows } = props.controls.staff;
  const isInside = followSource(
    props.controls.room,
    ({ visit }) => visit.phase === 'inside' && visit.roomId === props.id,
  );
  return (
    <Panel title="Room Info" frame="blue" rules={ROOM_TOOL_RULES} onClose={() => windows.closeWindow('room', props.id)}>
      <div class={styles['tool']}>
        <Show when={props.record} fallback={<p class={styles['room']}>Loading...</p>}>
          {(record) => <RoomFacts {...props} record={record()} />}
        </Show>
        <div class={styles['enter']}>
          <PushButton isDisabled={isInside()} onPress={() => props.onEnterRoom(props.id)}>
            Enter room
          </PushButton>
          <PushButton onPress={() => openStaffWindow(props.controls.staff, 'roomChat', props.id)}>Chatlog</PushButton>
        </div>
        <span class={[styles['box'], styles['event']]} />
        <RoomActions {...props} />
      </div>
    </Panel>
  );
};
