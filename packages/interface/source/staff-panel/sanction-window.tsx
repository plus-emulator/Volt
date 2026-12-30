import type { Sanction } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import { describeTopic } from '../describe-topic.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { followStaffAnswer } from './follow-staff-answer.ts';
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
  { value: 'caution', title: 'Alert', permission: 'moderation.caution', canReachOffline: false, isTextRequired: true },
  { value: 'mute', title: 'Mute 1h', permission: 'moderation.mute', canReachOffline: false, isTextRequired: false },
  { ...BAN, value: 'banFor18Hours', title: 'Ban 18h' },
  { ...BAN, value: 'banFor7Days', title: 'Ban 7 days' },
  { ...BAN, value: 'banFor30Days', title: 'Ban 30 days (step 1)' },
  { ...BAN, value: 'banForever', title: 'Ban 100 years' },
  { value: 'kick', title: 'Kick', permission: 'moderation.kick', canReachOffline: false, isTextRequired: false },
  { ...TRADE_LOCK, value: 'lockTradingFor7Days', title: 'Lock trade 1 week' },
  { ...TRADE_LOCK, value: 'lockTradingFor365Days', title: 'Lock trading for a year' },
  { value: 'message', title: 'Message', permission: 'moderation.alert', canReachOffline: false, isTextRequired: true },
];

const NO_TOPIC = 0;

interface TopicFieldProps extends StaffPageProps {
  readonly topicId: number;
  readonly onChange: (topicId: number) => void;
}

const TopicField = (props: TopicFieldProps) => {
  const { safety } = props.controls;
  const texts = createMemo(() => safety.loadTopicTexts());
  const topics = () =>
    safety.reports.topicGroups
      .flatMap((group) => group.topics)
      .map(({ id }) => ({ value: id, title: describeTopic(id, safety.reports.topicGroups, texts()) }));
  return (
    <span class={styles['topic']}>
      <SelectField
        title="CFH topic:"
        isTitleHidden
        look="boxed"
        options={topics()}
        value={props.topicId}
        onChange={props.onChange}
      />
    </span>
  );
};

const canSanction = (chosen: SanctionChoice | undefined, isOnline: boolean, text: string): boolean => {
  if (!chosen || (!isOnline && !chosen.canReachOffline)) return false;
  return !chosen.isTextRequired || text.trim() !== '';
};

export const SanctionWindow = (props: SanctionWindowProps) => {
  const { commands, desk, windows } = props.controls.staff;
  const record = followStaffAnswer(desk, 'player', props.id).playerRecord;
  const [topicId, setTopicId] = createSignal(NO_TOPIC);
  const [sanction, setSanction] = createSignal<Sanction | ''>('');
  const [text, setText] = createSignal('');
  const choices = () => SANCTION_CHOICES.filter(({ permission }) => props.controls.player.permissions.has(permission));
  const choice = () => choices().find(({ value }) => value === sanction());
  const canPunish = () => topicId() !== NO_TOPIC && canSanction(choice(), record()?.isOnline ?? false, text());
  const close = (): void => windows.closeWindow('sanction', props.id);
  const punish = (): void => {
    const chosen = choice();
    if (!chosen) return;
    commands.punish({ accountId: props.id, sanction: chosen.value, text: text().trim(), topicId: topicId() });
    close();
  };
  return (
    <Panel title={`Mod action on: ${record()?.name ?? ''}`} frame="blue" rules={SANCTION_RULES} onClose={close}>
      <div class={styles['sanction']}>
        <TopicField {...props} topicId={topicId()} onChange={setTopicId} />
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
        <span class={styles['info']}>Optional message to user, overrides default text:</span>
        <span class={styles['text']}>
          <LongTextField label="Message" text={text()} longestText={LONGEST_TEXT} onInput={setText} />
        </span>
        <span class={styles['default']}>
          <PushButton isDisabled onPress={close}>
            Default sanction
          </PushButton>
          (not available)
        </span>
        <span class={styles['custom']}>
          <PushButton isDisabled={!canPunish()} onPress={punish}>
            Custom sanction
          </PushButton>
        </span>
      </div>
    </Panel>
  );
};
