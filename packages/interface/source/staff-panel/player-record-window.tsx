import type { PlayerRecord } from '@volt/world';
import { For, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import { describeStaffAge } from './describe-staff-age.ts';
import type { StaffWindowProps } from './staff-window-props.ts';
import styles from './player-record-window.module.css';
import { openStaffWindow } from './open-staff-window.ts';

interface PlayerRecordWindowProps extends StaffWindowProps {
  readonly id: number;
  readonly record: PlayerRecord | undefined;
}

const PLAYER_RECORD_RULES: WindowRules = { size: [292, 234], place: [200, 4], margins: [25, 6, 7] };

const RECENT_SANCTION_HOURS = 48;
const LAST_SANCTION_ROW = 6;

const shadeSanction = (hours: number): string =>
  `rgb(${(255 * Math.max(0, RECENT_SANCTION_HOURS - hours)) / RECENT_SANCTION_HOURS} 0 0)`;

const listFacts = (record: PlayerRecord): readonly (readonly [row: number, title: string, value: string])[] => [
  [1, 'Name', record.name],
  [2, 'CFHs', String(record.reportCount)],
  [3, 'Abusive CFHs', String(record.abusiveReportCount)],
  [4, 'Cautions', String(record.cautionCount)],
  [5, 'Bans', String(record.banCount)],
  [LAST_SANCTION_ROW, 'Last sanction', record.lastSanction],
  [7, 'Trade locks', String(record.tradeLockCount)],
  [8, 'Lock Expires', record.tradeLockEnd ?? 'No active lock'],
  [9, 'Last Login', describeStaffAge(record.minutesSinceVisit * SECONDS_PER_MINUTE)],
  [10, 'Online', record.isOnline ? 'Yes' : 'No'],
  [11, 'Purchase', record.lastPurchase || 'No purchases'],
  [13, 'Banned Accs.', String(record.identityBanCount)],
  [14, 'Registered', describeStaffAge(record.minutesSinceRegistration * SECONDS_PER_MINUTE)],
];

export const PlayerRecordFacts = (props: PlayerRecordWindowProps) => {
  const canSendMessage = () => props.controls.player.permissions.has('moderation.alert');
  return (
    <div class={styles['info']}>
      <Show when={props.record} fallback={<span class={styles['loading']}>Loading...</span>}>
        {(record) => (
          <dl class={styles['fields']}>
            <For each={listFacts(record())}>
              {([row, title, value]) => (
                <div class={styles['field']} style={{ 'grid-row': row }}>
                  <dt>{title}</dt>
                  <dd
                    style={{
                      color: row === LAST_SANCTION_ROW ? shadeSanction(record().hoursSinceSanction) : undefined,
                    }}
                  >
                    {value}
                  </dd>
                </div>
              )}
            </For>
            <dd class={styles['email']}>{record().email || 'No email found'}</dd>
            <dd class={styles['classification']}>{record().classification || '-'}</dd>
          </dl>
        )}
      </Show>
      <div class={styles['buttons']}>
        <PushButton onPress={() => openStaffWindow(props.controls.staff, 'playerChat', props.id)}>Room Chat</PushButton>
        <PushButton
          isDisabled={!canSendMessage()}
          onPress={() => openStaffWindow(props.controls.staff, 'message', props.id)}
        >
          Send Message
        </PushButton>
        <PushButton onPress={() => openStaffWindow(props.controls.staff, 'visits', props.id)}>Room Visits</PushButton>
        <span />
        <PushButton onPress={() => openStaffWindow(props.controls.staff, 'sanction', props.id)}>Mod Action</PushButton>
      </div>
    </div>
  );
};

export const PlayerRecordWindow = (props: PlayerRecordWindowProps) => (
  <Panel
    title="User Info"
    frame="blue"
    rules={PLAYER_RECORD_RULES}
    onClose={() => props.controls.staff.windows.closeWindow('player', props.id)}
  >
    <PlayerRecordFacts {...props} />
  </Panel>
);
