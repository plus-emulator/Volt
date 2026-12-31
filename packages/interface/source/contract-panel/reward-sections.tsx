import { LONGEST_REWARD_TEXT } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { Section } from '../wired-fields/section.tsx';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './contract-panel.module.css';
import type { ContractSectionsProps } from './contract-sections-props.ts';
import { RewardRequirements } from './reward-requirements.tsx';

const EARNING_SOURCES = [11, 13] as const;

export const RewardSections = (props: ContractSectionsProps) => {
  const text = useWiredTexts();
  const contract = () => props.draft.contract();
  const hasCredits = () => contract().reward.some(({ furniture }) => !furniture);
  return (
    <>
      <RewardRequirements {...props} />
      <Section title={text('wiredcontracts.reward_contract.reward_popup')}>
        <div class={styles['popup']}>
          <LongTextField
            label={text('wiredcontracts.reward_contract.reward_popup')}
            hint={text('wiredcontracts.reward_contract.reward_popup.text.tooltip')}
            longestText={LONGEST_REWARD_TEXT}
            text={contract().text}
            onInput={(rewardText) => props.draft.change({ text: rewardText })}
          />
          <CheckField
            title={text('wiredcontracts.reward_contract.reward_popup.show_by_default')}
            isChecked={contract().isShownAtOnce}
            onChange={(isShownAtOnce) => props.draft.change({ isShownAtOnce })}
          />
        </div>
      </Section>
      <fieldset class={styles['group']} disabled={!hasCredits()}>
        <Section title={text('wiredcontracts.reward_contract.earnings_category')} fold="folded">
          <WiredSelect
            title={text('wiredcontracts.reward_contract.earnings_category')}
            options={EARNING_SOURCES.map((source) => ({
              value: source,
              title: text(`wiredfurni.params.earnings_category.${source}`),
            }))}
            value={contract().earningSource}
            onChange={(earningSource) => props.draft.change({ earningSource })}
          />
        </Section>
      </fieldset>
    </>
  );
};
