import type { Sanction } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import styles from './sanction-window.module.css';
import type { StaffPageProps } from './staff-page-props.ts';

interface SanctionWindowProps extends StaffPageProps {
  readonly id: number;
}

const SANCTION_RULES: WindowRules = { size: [383, 295], place: [60, 4], margins: [25, 6, 7] };
const LONGEST_TEXT = 500;

interface SanctionChoice {
  readonly value: Sanction;
  readonly title: string;
  readonly permission: string;
  readonly canReachOffline: boolean;
  readonly isTextRequired: boolean;
}

const BAN = { permission: 'moderation.ban.soft', canReachOffline: false, isTextRequired: true };
const TRADE_LOCK = { permission: 'moderation.trade_lock', canReachOffline: true, isTextRequired: true };

const SANCTION_CHOICES: readonly SanctionChoice[] = [
  {
    value: 'message',
    title: 'Send a message',
    permission: 'moderation.alert',
    canReachOffline: false,
    isTextRequired: true,
  },
  {
    value: 'caution',
    title: 'Caution',
    permission: 'moderation.caution',
    canReachOffline: false,
    isTextRequired: true,
  },
  {
    value: 'mute',
    title: 'Mute for an hour',
    permission: 'moderation.mute',
    canReachOffline: false,
    isTextRequired: false,
  },
  {
    value: 'kick',
    title: 'Kick out of the room',
    permission: 'moderation.kick',
    canReachOffline: false,
    isTextRequired: false,
  },
  { ...BAN, value: 'banFor18Hours', title: 'Ban for 18 hours' },
  { ...BAN, value: 'banFor7Days', title: 'Ban for 7 days' },
  { ...BAN, value: 'banFor30Days', title: 'Ban for 30 days' },
  { ...BAN, value: 'banForever', title: 'Ban for good' },
  { ...TRADE_LOCK, value: 'lockTradingFor7Days', title: 'Lock trading for 7 days' },
  { ...TRADE_LOCK, value: 'lockTradingFor365Days', title: 'Lock trading for a year' },
];

const findRecord = (props: SanctionWindowProps) =>
  followSource(props.controls.staff.desk, ({ windows }) => {
    const page = windows.find((shown) => shown.kind === 'player' && shown.id === props.id);
    return page?.kind === 'player' ? page.record : undefined;
  });

export const SanctionWindow = (props: SanctionWindowProps) => {
  const { commands, desk } = props.controls.staff;
  const record = findRecord(props);
  const [sanction, setSanction] = createSignal<Sanction>('message');
  const [text, setText] = createSignal('');
  const choices = () => SANCTION_CHOICES.filter(({ permission }) => props.controls.player.permissions.has(permission));
  const choice = () => choices().find(({ value }) => value === sanction());
  const canPunish = (): boolean => {
    const chosen = choice();
    if (!chosen || (!record()?.isOnline && !chosen.canReachOffline)) return false;
    return !chosen.isTextRequired || text().trim() !== '';
  };
  const close = (): void => desk.closeWindow('sanction', props.id);
  const punish = (): void => {
    commands.punish(props.id, sanction(), text().trim());
    close();
  };
  return (
    <Panel title={`Mod action on: ${record()?.name ?? ''}`} frame="blue" rules={SANCTION_RULES} onClose={close}>
      <div class={styles['sanction']}>
        <span class={styles['type']}>
          <SelectField
            title="Sanction type:"
            isTitleHidden
            look="boxed"
            options={choices()}
            value={sanction()}
            onChange={setSanction}
          />
        </span>
        <Show when={choice()?.isTextRequired}>
          <span class={styles['info']}>Optional message to user, overrides default text:</span>
          <span class={styles['text']}>
            <LongTextField label="Message" text={text()} longestText={LONGEST_TEXT} onInput={setText} />
          </span>
        </Show>
        <span class={styles['custom']}>
          <PushButton isDisabled={!canPunish()} onPress={punish}>
            Custom sanction
          </PushButton>
        </span>
      </div>
    </Panel>
  );
};
