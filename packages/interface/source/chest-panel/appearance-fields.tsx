import { Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { Section } from '../wired-fields/section.tsx';
import { SlotSection } from '../wired-form-window/slot-section.tsx';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import type { ChestFieldsProps } from './chest-fields-props.ts';
import styles from './chest-panel.module.css';

interface AppearanceFieldsProps extends ChestFieldsProps {
  readonly hasPreview: boolean;
}

const LID_MODES = [0, 1, 2, 3] as const;
const PREVIEW_MODES = [0, 1, 2, 3, 4, 5, 6, 7] as const;
const NO_PREVIEW = 0;
const PREVIEW_AMOUNTS = [1, 2, 3, 4].map((amount) => ({ value: amount, title: String(amount) }));

export const AppearanceFields = (props: AppearanceFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <SlotSection title={readText('wiredchests.settings.appearance')}>
      <Section title={readText('wiredchests.settings.appearance.state')} hasRuler={false}>
        <WiredSelect
          title={readText('wiredchests.settings.appearance.state')}
          options={LID_MODES.map((mode) => ({
            value: mode,
            title: readText(`wiredchests.settings.appearance.state.${mode}`),
          }))}
          value={props.settings.lidMode}
          onChange={(lidMode) => props.onChange({ lidMode })}
        />
      </Section>
      <Show when={props.hasPreview}>
        <Section title={readText('wiredchests.settings.appearance.preview')}>
          <div class={styles['preview']}>
            <WiredSelect
              title={readText('wiredchests.settings.appearance.preview')}
              options={PREVIEW_MODES.map((mode) => ({
                value: mode,
                title: readText(`wiredchests.settings.appearance.preview.${mode}`),
              }))}
              value={props.settings.previewMode}
              onChange={(previewMode) => props.onChange({ previewMode })}
            />
            <p class={styles['note']}>{readText('wiredchests.settings.appearance.preview.note')}</p>
          </div>
        </Section>
        <fieldset class={styles['group']} disabled={props.settings.previewMode === NO_PREVIEW}>
          <Section title={readText('wiredchests.settings.appearance.preview_amount')}>
            <WiredSelect
              title={readText('wiredchests.settings.appearance.preview_amount')}
              options={PREVIEW_AMOUNTS}
              value={props.settings.previewAmount}
              onChange={(previewAmount) => props.onChange({ previewAmount })}
            />
          </Section>
        </fieldset>
      </Show>
    </SlotSection>
  );
};
