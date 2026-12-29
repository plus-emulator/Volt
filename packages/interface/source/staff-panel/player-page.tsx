import type { PlayerRecord } from '@volt/world';
import { Show } from 'solid-js';
import { describeElapsed } from '../describe-time.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import { FactList } from '../fact-list/fact-list.tsx';
import { SanctionForm } from './sanction-form.tsx';
import type { StaffPageProps } from './staff-page-props.ts';
import styles from './staff-panel.module.css';

interface PlayerPageProps extends StaffPageProps {
  readonly id: number;
  readonly record: PlayerRecord | undefined;
}

const listFacts = (record: PlayerRecord): Readonly<Record<string, string | number>> => ({
  Name: record.name,
  'Last visit': record.isOnline ? 'Online now' : describeElapsed(record.minutesSinceVisit * SECONDS_PER_MINUTE),
  Registered: describeElapsed(record.minutesSinceRegistration * SECONDS_PER_MINUTE),
  ...(record.email && { Email: record.email }),
  'Reports sent': `${record.reportCount}, of which ${record.abusiveReportCount} abuse`,
  Cautions: record.cautionCount,
  Bans: record.banCount,
  'Trade locks': record.tradeLockCount,
  ...(record.tradeLockEnd && { 'Trade lock ends': `${record.tradeLockEnd} UTC` }),
});

export const PlayerPage = (props: PlayerPageProps) => {
  const { openPastVisits, openPlayerChat } = props.controls.staff.commands;
  return (
    <div class={styles['page']}>
      <Show when={props.record} fallback={<p class={styles['text']}>Loading the record…</p>}>
        {(record) => <FactList facts={listFacts(record())} />}
      </Show>
      <div class={styles['buttons']}>
        <PushButton onPress={() => props.controls.profile.open(props.id)}>Profile</PushButton>
        <PushButton onPress={() => openPastVisits(props.id)}>Visited rooms</PushButton>
        <PushButton onPress={() => openPlayerChat(props.id)}>Chat</PushButton>
      </div>
      <SanctionForm accountId={props.id} isOnline={props.record?.isOnline ?? false} controls={props.controls} />
    </div>
  );
};
