import { LONGEST_CHEST_DESCRIPTION, LONGEST_CHEST_NAME } from '@volt/world';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { Section } from '../wired-fields/section.tsx';
import { SlotSection } from '../wired-form-window/slot-section.tsx';
import type { ChestFieldsProps } from './chest-fields-props.ts';

export const NameFields = (props: ChestFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <SlotSection title={readText('wiredchests.settings.info')}>
      <Section title={readText('wiredchests.settings.info.name')} hasRuler={false}>
        <TextField
          type="text"
          label={readText('wiredchests.settings.info.name')}
          hint=""
          longestText={LONGEST_CHEST_NAME}
          text={props.settings.name}
          onInput={(name) => props.onChange({ name })}
        />
      </Section>
      <Section title={readText('wiredchests.settings.info.desc')}>
        <LongTextField
          label={readText('wiredchests.settings.info.desc')}
          longestText={LONGEST_CHEST_DESCRIPTION}
          text={props.settings.description}
          onInput={(description) => props.onChange({ description })}
        />
      </Section>
    </SlotSection>
  );
};
