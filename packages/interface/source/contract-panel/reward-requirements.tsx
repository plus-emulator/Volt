import { ExchangeParts } from '../exchange-parts/exchange-parts.tsx';
import { Section } from '../wired-fields/section.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import type { ContractSectionsProps } from './contract-sections-props.ts';

export const RewardRequirements = (props: ContractSectionsProps) => {
  const text = useWiredTexts();
  return (
    <Section title={text('wiredcontracts.reward_requirements')}>
      <ExchangeParts
        title={text('wiredcontracts.reward_rule')}
        parts={props.draft.contract().reward}
        describe={props.describe}
        onPress={(_part, position) => props.draft.openPart('reward', position)}
        editing={props.draft.editRule('reward', text('wiredcontracts.add_element.title'))}
      />
    </Section>
  );
};
