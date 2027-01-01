import { createMemo, createSignal, For, onCleanup, Show, untrack } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import { NumberInput } from '../number-field/number-input.tsx';
import textStyles from '../text-field/text-field.module.css';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { ownWords } from './field-text.ts';
import numberStyles from './number-fields.module.css';
import { OptionRow } from './option-rows.tsx';
import optionStyles from './option-rows.module.css';
import { EMPTY_REWARD, findRewardProblem, readRewards, type Reward, writeRewards } from './read-rewards.ts';
import styles from './reward-fields.module.css';
import { Section, section } from './section.tsx';

const UNIQUE_AT = 1;
const LIMIT_AT = 2;
const USUAL_LIMIT = 60;
const MOST_LIMIT = 1000;
const USUAL_ROWS = 5;
const MOST_ROWS = 20;
const LONGEST_CODE = 100;
const LONGEST_CHANCE = 3;
const NOT_IN_CODES = /[,;\t]/g;
const NOT_IN_CHANCES = /\D/g;

export const rewardLimit = section(ownWords('Reward limit'), [
  (props) => {
    const limit = (): number => props.form.readNumber(LIMIT_AT);
    const title = 'wiredfurni.params.prizelimit';
    const input: WiredField = () => (
      <span class={numberStyles['number']}>
        <NumberInput
          label={props.form.text(title, { amount: '' })}
          least={1}
          most={MOST_LIMIT}
          value={limit() || USUAL_LIMIT}
          onChange={(value) => props.form.writeNumber(LIMIT_AT, value)}
        />
      </span>
    );
    return (
      <>
        <OptionRow
          form={props.form}
          type="checkbox"
          option={{ title: { key: title, values: { amount: '' } }, beside: [input] }}
          isChosen={limit() > 0}
          onChange={(isChecked) => props.form.writeNumber(LIMIT_AT, isChecked ? USUAL_LIMIT : 0)}
        />
        <Show when={limit() === 0}>
          <p class={styles['problem']}>There is no limit. Choose only badges or furniture that cannot be traded.</p>
        </Show>
      </>
    );
  },
]);

interface RewardRowProps {
  readonly number: number;
  readonly reward: Reward;
  readonly hasChance: boolean;
  readonly onChange: (changed: Partial<Reward>) => void;
}

const RewardRow = (props: RewardRowProps) => (
  <>
    <label class={styles['badge']}>
      <input
        class={optionStyles['mark']}
        type="checkbox"
        aria-label={`Reward ${props.number} is a badge`}
        checked={props.reward.isBadge}
        onChange={(event) => props.onChange({ isBadge: event.currentTarget.checked })}
      />
    </label>
    <input
      class={textStyles['field']}
      type="text"
      aria-label={`Code of reward ${props.number}`}
      autocomplete="off"
      maxlength={LONGEST_CODE}
      value={props.reward.code}
      onInput={({ currentTarget }) => {
        currentTarget.value = currentTarget.value.replaceAll(NOT_IN_CODES, '');
        props.onChange({ code: currentTarget.value });
      }}
    />
    <input
      class={textStyles['field']}
      type="text"
      inputmode="numeric"
      aria-label={`Chance of reward ${props.number}`}
      title="Chance to get this reward, from 1 to 100"
      autocomplete="off"
      maxlength={LONGEST_CHANCE}
      disabled={!props.hasChance}
      value={props.reward.chance}
      onInput={({ currentTarget }) => {
        currentTarget.value = currentTarget.value.replaceAll(NOT_IN_CHANCES, '');
        props.onChange({ chance: currentTarget.value });
      }}
    />
  </>
);

const createRewardList = (form: WiredForm) => {
  const [draft, setDraft] = createSignal<readonly Reward[]>([]);
  const [rowCount, setRowCount] = createSignal(USUAL_ROWS);
  const rewards = createMemo(() => {
    const { text } = form.settings();
    return writeRewards(draft()) === text ? draft() : readRewards(text).slice(0, MOST_ROWS);
  });
  const shownCount = () => Math.max(rowCount(), rewards().length);
  const rows = createMemo(() =>
    Array.from({ length: shownCount() }, (_unused, position) => rewards()[position] ?? EMPTY_REWARD),
  );
  return {
    rows,
    canGrow: () => shownCount() < MOST_ROWS,
    grow: () => setRowCount(shownCount() + 1),
    change: (position: number, changed: Partial<Reward>): void => {
      const written = rows().map((reward, place) => (place === position ? { ...reward, ...changed } : reward));
      setDraft(written);
      form.change({ text: writeRewards(written) });
    },
  };
};

export const rewardRows: WiredField = (props) => {
  const list = createRewardList(untrack(() => props.form));
  const hasChances = () => props.form.readNumber(UNIQUE_AT) === 0;
  const problem = () => findRewardProblem(list.rows(), hasChances());
  onCleanup(
    props.form.watchFault(() => {
      const words = problem();
      return words === undefined ? undefined : ownWords(words);
    }),
  );
  return (
    <Section
      title="Rewards"
      aside={
        <Show when={list.canGrow()}>
          <LinkButton onPress={list.grow}>Add reward</LinkButton>
        </Show>
      }
    >
      <div class={styles['rewards']}>
        <span>Badge?</span>
        <span>Item or badge code</span>
        <span>Chance</span>
        <For each={list.rows()} keyed={false}>
          {(reward, position) => (
            <RewardRow
              number={position + 1}
              reward={reward()}
              hasChance={hasChances()}
              onChange={(changed) => list.change(position, changed)}
            />
          )}
        </For>
      </div>
      <Show when={problem()}>{(words) => <output class={styles['problem']}>{words()}</output>}</Show>
    </Section>
  );
};
