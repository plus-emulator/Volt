import type { Sanction } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { FadingNotice, type Notice } from '../fading-notice/fading-notice.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { StaffTextField } from './staff-text-field.tsx';
import styles from './staff-panel.module.css';

interface SanctionFormProps {
  readonly accountId: number;
  readonly isOnline: boolean;
  readonly controls: RoomControls;
}

interface SanctionChoice {
  readonly value: Sanction;
  readonly title: string;
  readonly permission: string;
  readonly canReachOffline: boolean;
  readonly textTitle: string | undefined;
}

const PLAYER_TEXT_TITLE = 'Text for the player';
const BAN = { permission: 'moderation.ban.soft', canReachOffline: false, textTitle: 'Reason, for the hotel staff' };
const TRADE_LOCK = { permission: 'moderation.trade_lock', canReachOffline: true, textTitle: PLAYER_TEXT_TITLE };

const SANCTION_CHOICES: readonly SanctionChoice[] = [
  {
    value: 'message',
    title: 'Send a message',
    permission: 'moderation.alert',
    canReachOffline: false,
    textTitle: PLAYER_TEXT_TITLE,
  },
  {
    value: 'caution',
    title: 'Caution',
    permission: 'moderation.caution',
    canReachOffline: false,
    textTitle: PLAYER_TEXT_TITLE,
  },
  {
    value: 'mute',
    title: 'Mute for an hour',
    permission: 'moderation.mute',
    canReachOffline: false,
    textTitle: undefined,
  },
  {
    value: 'kick',
    title: 'Kick out of the room',
    permission: 'moderation.kick',
    canReachOffline: false,
    textTitle: undefined,
  },
  { ...BAN, value: 'banFor18Hours', title: 'Ban for 18 hours' },
  { ...BAN, value: 'banFor7Days', title: 'Ban for 7 days' },
  { ...BAN, value: 'banFor30Days', title: 'Ban for 30 days' },
  { ...BAN, value: 'banForever', title: 'Ban for good' },
  { ...TRADE_LOCK, value: 'lockTradingFor7Days', title: 'Lock trading for 7 days' },
  { ...TRADE_LOCK, value: 'lockTradingFor365Days', title: 'Lock trading for a year' },
];

export const SanctionForm = (props: SanctionFormProps) => {
  const [sanction, setSanction] = createSignal<Sanction>('message');
  const [text, setText] = createSignal('');
  const [notice, setNotice] = createSignal<Notice | undefined>();
  const choices = () => SANCTION_CHOICES.filter(({ permission }) => props.controls.player.permissions.has(permission));
  const choice = () => choices().find(({ value }) => value === sanction());
  const findProblem = (): string => {
    const chosen = choice();
    if (!chosen) return 'Choose what to do.';
    if (!props.isOnline && !chosen.canReachOffline) return 'The hotel can do this only while the player is online.';
    return chosen.textTitle && text().trim() === '' ? 'Write a text first.' : '';
  };
  const punish = (): void => {
    props.controls.staff.commands.punish(props.accountId, sanction(), text().trim());
    setNotice({ message: `Asked the hotel: ${choice()?.title}.` });
    setText('');
  };
  return (
    <div class={styles['form']}>
      <SelectField title="What to do" options={choices()} value={sanction()} onChange={setSanction} />
      <Show when={choice()?.textTitle}>
        {(title) => (
          <StaffTextField
            title={title()}
            text={text()}
            readyTexts={props.controls.staff.desk.playerTexts}
            onChange={setText}
          />
        )}
      </Show>
      <FadingNotice notice={notice()} onFade={() => setNotice(undefined)} />
      <ButtonRow>
        <span>{findProblem()}</span>
        <PushButton isMainAction isDisabled={findProblem() !== ''} onPress={punish}>
          Do it
        </PushButton>
      </ButtonRow>
    </div>
  );
};
