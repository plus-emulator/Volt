import { createSignal } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { type AmountRow, writeAmount, writeVariableOption } from '../wired-fields/amount-row.ts';
import { Section } from '../wired-fields/section.tsx';
import { amountInput } from '../wired-fields/variable-fields.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { PackLine } from './pack-line.tsx';
import styles from './trax-field.module.css';
import { TraxPad } from './trax-pad.tsx';

interface TraxRow extends AmountRow {
  readonly packAt: number;
  readonly packSourceAt: number;
}

const SAMPLE_TITLE = 'wiredfurni.params.trax_sound.sample';

export const traxField = (row: TraxRow): WiredField => {
  const Sample = amountInput(row, SAMPLE_TITLE);
  return (props) => {
    loadPanelArt('wired-trax');
    const [sample, setSample] = createSignal(0);
    const pack = () => props.form.readNumber(row.packAt);
    const choosePack = (chosen: number): void => {
      setSample(0);
      props.form.writeNumber(row.packAt, chosen);
    };
    const applySample = (): void => {
      writeVariableOption(props.form, row, false);
      writeAmount(props.form, row, sample());
      props.form.writeNumber(row.packSourceAt, 0);
    };
    return (
      <Section title="">
        <PackLine form={props.form} pack={pack()} onChoose={choosePack} />
        <h4 class={styles['title']}>{props.form.text(SAMPLE_TITLE)}</h4>
        <Sample form={props.form} />
        <div class={styles['line']}>
          <TraxPad
            pack={pack()}
            chosen={sample()}
            playSample={props.form.controls.wired.playTraxSample}
            onChoose={setSample}
          />
          <PushButton isDisabled={sample() === 0} onPress={applySample}>
            {props.form.text('wiredfurni.params.trax_sound.use_sample')}
          </PushButton>
        </div>
      </Section>
    );
  };
};
