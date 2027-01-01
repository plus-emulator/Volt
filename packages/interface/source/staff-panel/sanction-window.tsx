import type { Sanction } from '@volt/world';
import { createSignal, Loading, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { describeNextSanction } from './describe-next-sanction.ts';
import { followStaffAnswer } from './follow-staff-answer.ts';
import styles from './sanction-window.module.css';
import { StaffAlert } from './staff-alert.tsx';
import type { StaffWindowProps } from './staff-window-props.ts';
import { TopicField } from './topic-field.tsx';

interface SanctionWindowProps extends StaffWindowProps {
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

const BAN = { permission: 'moderation.ban.soft', canReachOffline: true, isTextRequired: false };
const TRADE_LOCK = { permission: 'moderation.trade_lock', canReachOffline: true, isTextRequired: false };

const SANCTION_CHOICES: readonly SanctionChoice[] = [
  { value: 'caution', title: 'Alert', permission: 'moderation.caution', canReachOffline: false, isTextRequired: true },
  { value: 'mute', title: 'Mute 1h', permission: 'moderation.mute', canReachOffline: true, isTextRequired: false },
  { ...BAN, value: 'banFor18Hours', title: 'Ban 18h' },
  { ...BAN, value: 'banFor7Days', title: 'Ban 7 days' },
  { ...BAN, value: 'banFor30Days', title: 'Ban 30 days (step 1)' },
  { ...BAN, value: 'banFor30DaysAgain', title: 'Ban 30 days (step 2)' },
  { ...BAN, value: 'banForever', title: 'Ban 100 years' },
  { value: 'kick', title: 'Kick', permission: 'moderation.kick', canReachOffline: false, isTextRequired: false },
  { ...TRADE_LOCK, value: 'lockTradingFor7Days', title: 'Lock trade 1 week' },
  { ...TRADE_LOCK, value: 'lockTradingFor365Days', title: 'Lock trading for a year' },
  { value: 'message', title: 'Message', permission: 'moderation.alert', canReachOffline: false, isTextRequired: true },
];

const NO_TOPIC = 0;
const NO_TOPIC_PROBLEM = 'Please select a topic.';

interface SanctionDraft {
  readonly topicId: number;
  readonly text: string;
  readonly permissions: ReadonlySet<string>;
}

const findProblem = (
  chosen: SanctionChoice | undefined,
  { permissions, text, topicId }: SanctionDraft,
): string | undefined => {
  if (topicId === NO_TOPIC) return NO_TOPIC_PROBLEM;
  if (!chosen) return 'Please select a sanction.';
  if (!permissions.has(chosen.permission)) return 'You have insufficient permissions.';
  return chosen.isTextRequired && text === '' ? 'Please write a message to user.' : undefined;
};

const createDraft = (props: SanctionWindowProps) => {
  const { commands, desk, windows } = props.controls.staff;
  const record = followStaffAnswer(desk, 'player', props.id).playerRecord;
  const nextSanction = followStaffAnswer(desk, 'playerSanction', props.id).nextSanction;
  const [topicId, setTopicId] = createSignal(NO_TOPIC);
  const [sanction, setSanction] = createSignal<Sanction | ''>('');
  const [text, setText] = createSignal('');
  const [problem, setProblem] = createSignal<string>();
  const choice = () => SANCTION_CHOICES.find(({ value }) => value === sanction());
  const chooseTopic = (chosenId: number): void => {
    setTopicId(chosenId);
    commands.requestNextSanction({ accountId: props.id }, chosenId);
  };
  const close = (): void => windows.closeWindow('sanction', props.id);
  const punish = (): void => {
    const chosen = choice();
    const found = findProblem(chosen, {
      topicId: topicId(),
      text: text().trim(),
      permissions: props.controls.player.permissions,
    });
    setProblem(found);
    if (!chosen || found) return;
    commands.punish({ accountId: props.id, sanction: chosen.value, text: text().trim(), topicId: topicId() });
    close();
  };
  const punishByDefault = (): void => {
    setProblem(topicId() === NO_TOPIC ? NO_TOPIC_PROBLEM : undefined);
    if (topicId() === NO_TOPIC) return;
    commands.giveNextSanction({ accountId: props.id, text: text().trim(), topicId: topicId() });
    close();
  };
  return {
    chooseTopic,
    close,
    forgetProblem: () => setProblem(undefined),
    isOutOfReach: () => choice()?.canReachOffline === false && record()?.isOnline !== true,
    playerName: () => record()?.name ?? '',
    problem,
    nextSanction,
    punish,
    punishByDefault,
    sanction,
    setSanction,
    setText,
    text,
    topicId,
  };
};

export const SanctionWindow = (props: SanctionWindowProps) => {
  const draft = createDraft(props);
  return (
    <Panel title={`Mod action on: ${draft.playerName()}`} frame="blue" rules={SANCTION_RULES} onClose={draft.close}>
      <div class={styles['sanction']}>
        <Loading>
          <span class={styles['topic']}>
            <TopicField controls={props.controls} topicId={draft.topicId()} onChange={draft.chooseTopic} />
          </span>
        </Loading>
        <span class={styles['type']}>
          <SelectField
            title="Sanction type:"
            isTitleHidden
            options={SANCTION_CHOICES}
            value={draft.sanction()}
            onChange={draft.setSanction}
          />
        </span>
        <span class={styles['info']}>Optional message to user, overrides default text:</span>
        <span class={styles['text']}>
          <LongTextField label="Message" text={draft.text()} longestText={LONGEST_TEXT} onInput={draft.setText} />
        </span>
        <span class={styles['default']}>
          <PushButton onPress={draft.punishByDefault}>Default sanction</PushButton>
          <Show when={draft.nextSanction()}>{(next) => `(${describeNextSanction(next())})`}</Show>
        </span>
        <span class={styles['custom']}>
          <PushButton isDisabled={draft.isOutOfReach()} onPress={draft.punish}>
            Custom sanction
          </PushButton>
        </span>
        <StaffAlert text={draft.problem()} onClose={draft.forgetProblem} />
      </div>
    </Panel>
  );
};
