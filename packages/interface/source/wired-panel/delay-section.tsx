import { createSignal, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { NumberInput } from '../number-field/number-input.tsx';
import { SliderSteps } from '../slider-field/slider-steps.tsx';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import numberStyles from '../wired-fields/number-fields.module.css';
import { Section } from '../wired-fields/section.tsx';
import type { WiredForm } from './wired-form.ts';
import styles from './wired-panel.module.css';

interface DelayMode {
  readonly name: 'standard' | 'precise';
  readonly title: WiredTextKey;
  readonly most: number;
  readonly secondsPerStep: number;
  readonly unit: number;
}

const STANDARD: DelayMode = {
  name: 'standard',
  title: 'wiredfurni.params.delay.mode.standard',
  most: 120,
  secondsPerStep: 0.5,
  unit: 1,
};
const PRECISE: DelayMode = {
  name: 'precise',
  title: 'wiredfurni.params.delay.mode.precise',
  most: 1200,
  secondsPerStep: 0.05,
  unit: -50,
};
const TITLE = 'wiredfurni.params.delay.seconds';
const DECIMALS = 2;

export const DelaySection = (props: { readonly form: WiredForm }) => {
  const delay = (): number => props.form.settings().delay;
  const [mode, setMode] = createSignal(untrack(() => (delay() < 0 ? PRECISE : STANDARD)));
  const steps = (): number => Math.round(delay() / mode().unit);
  const write = (wanted: number): void => props.form.change({ delay: wanted === 0 ? 0 : wanted * mode().unit });
  const toggleMode = (): void => {
    const seconds = steps() * mode().secondsPerStep;
    const next = mode() === STANDARD ? PRECISE : STANDARD;
    setMode(next);
    const wanted = Math.min(next.most, Math.round(seconds / next.secondsPerStep));
    props.form.change({ delay: wanted === 0 ? 0 : wanted * next.unit });
  };
  return (
    <Section
      title={props.form.text(TITLE)}
      beside={
        <span class={numberStyles['number']}>
          <NumberInput
            label={props.form.text(TITLE)}
            least={0}
            most={mode().most * mode().secondsPerStep}
            step={mode().secondsPerStep}
            value={Number((steps() * mode().secondsPerStep).toFixed(DECIMALS))}
            onChange={(seconds) => write(Math.round(seconds / mode().secondsPerStep))}
          />
        </span>
      }
      aside={
        <button
          class={styles['pick']}
          type="button"
          title={props.form.text(mode().title)}
          aria-label={props.form.text(mode().title)}
          aria-pressed={mode() === PRECISE ? 'true' : 'false'}
          onClick={toggleMode}
        >
          <ArtIcon name={`delay-${mode().name}`} title="" />
        </button>
      }
    >
      <div class={numberStyles['steps']}>
        <SliderSteps title={props.form.text(TITLE)} least={0} most={mode().most} value={steps()} onChange={write} />
      </div>
    </Section>
  );
};
