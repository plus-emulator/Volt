import type { RoomClosing, RoomRecord } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-tool-window.module.css';
import { createStaffMessage } from './create-staff-message.ts';
import { StaffAlert } from './staff-alert.tsx';
import type { StaffWindowProps } from './staff-window-props.ts';
import { StaffTextField } from './staff-text-field.tsx';
import staffStyles from './staff-windows.module.css';
import { openStaffWindow } from './open-staff-window.ts';

interface RoomToolWindowProps extends StaffWindowProps {
  readonly id: number;
  readonly record: RoomRecord | undefined;
}

const ROOM_TOOL_RULES: WindowRules = { size: [240, 417], place: [10, 10], margins: [25, 6, 7] };
const NOTHING_CHOSEN: RoomClosing = { isLocking: false, isRenaming: false, isKicking: false };

const RoomFacts = (props: RoomToolWindowProps & { readonly record: RoomRecord }) => (
  <>
    <div class={[styles['box'], styles['room']]}>
      <b>{props.record.name}</b>
      <span class={styles['description']}>{props.record.description}</span>
      <Show when={props.record.tags.length > 0}>
        <span class={styles['tags']}>
          Tags: <span>{props.record.tags.join(', ')}</span>
        </span>
      </Show>
    </div>
    <div class={[styles['box'], styles['summary']]}>
      <dl class={styles['facts']}>
        <dt>Room owner:</dt>
        <dd>
          <button
            class={staffStyles['name']}
            type="button"
            title={props.record.owner.name}
            onClick={() => openStaffWindow(props.controls.staff, 'player', props.record.owner.id)}
          >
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
      <div class={styles['enter']}>
        <PushButton onPress={() => props.controls.navigator.enterRoom(props.id)}>Enter room</PushButton>
        <PushButton onPress={() => openStaffWindow(props.controls.staff, 'roomChat', props.id)}>Chatlog</PushButton>
      </div>
    </div>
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
  const { commands, desk, windows } = props.controls.staff;
  const [closing, setClosing] = createSignal(NOTHING_CHOSEN);
  const message = createStaffMessage();
  const isInside = followSource(
    props.controls.room,
    ({ visit }) => visit.phase === 'inside' && visit.roomId === props.id,
  );
  const canAddress = () => isInside() && props.controls.player.permissions.has('moderation.caution');
  const isClosing = () => Object.values(closing()).includes(true);
  const change = (part: Partial<RoomClosing>): void => {
    setClosing((previous) => ({ ...previous, ...part }));
  };
  const send = (tone: 'caution' | 'message', text: string): void => {
    commands.addressRoom(tone, text);
    if (isClosing()) commands.closeRoom(props.id, closing());
    windows.closeWindow('room', props.id);
  };
  return (
    <>
      <ClosingChecks closing={closing()} onChange={change} />
      <div class={styles['message']}>
        <StaffTextField
          hint="Type a mandatory message to the users in this text box."
          text={message.text()}
          readyTexts={desk.roomTexts}
          onChange={message.setText}
        />
      </div>
      <div class={styles['send']}>
        <PushButton isDisabled={!canAddress()} onPress={() => message.finish((text) => send('caution', text))}>
          Send Caution
        </PushButton>
        <PushButton isDisabled={!canAddress()} onPress={() => message.finish((text) => send('message', text))}>
          Send message
        </PushButton>
      </div>
      <StaffAlert text={message.problem()} onClose={message.forgetProblem} />
    </>
  );
};

export const RoomToolWindow = (props: RoomToolWindowProps) => {
  const { windows } = props.controls.staff;
  return (
    <Panel title="Room Info" frame="blue" rules={ROOM_TOOL_RULES} onClose={() => windows.closeWindow('room', props.id)}>
      <div class={styles['tool']}>
        <Show when={props.record} fallback={<p class={styles['room']}>Loading...</p>}>
          {(record) => (
            <>
              <RoomFacts {...props} record={record()} />
              <span class={[styles['box'], styles['event']]} />
              <RoomActions {...props} />
            </>
          )}
        </Show>
      </div>
    </Panel>
  );
};
