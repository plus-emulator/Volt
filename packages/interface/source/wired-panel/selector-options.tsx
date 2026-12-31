import { OptionRow } from '../wired-fields/option-rows.tsx';
import optionStyles from '../wired-fields/option-rows.module.css';
import { Section } from '../wired-fields/section.tsx';
import type { WiredForm } from './wired-form.ts';

export const SelectorOptions = (props: { readonly form: WiredForm }) => (
  <Section title={props.form.text('wiredfurni.params.selector_options_selector')}>
    <div>
      <div class={optionStyles['cell']}>
        <OptionRow
          form={props.form}
          type="checkbox"
          option={{ title: 'wiredfurni.params.selector_option.0' }}
          isChosen={props.form.settings().isFilter}
          onChange={(isFilter) => props.form.change({ isFilter })}
        />
      </div>
      <div class={optionStyles['cell']}>
        <OptionRow
          form={props.form}
          type="checkbox"
          option={{ title: 'wiredfurni.params.selector_option.1' }}
          isChosen={props.form.settings().isInverted}
          onChange={(isInverted) => props.form.change({ isInverted })}
        />
      </div>
    </div>
  </Section>
);
