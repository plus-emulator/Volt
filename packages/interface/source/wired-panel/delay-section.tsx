import { createSignal, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import { type NumberRange, SliderSection } from '../wired-fields/number-fields.tsx';
import type { WiredForm } from './wired-form.ts';
import styles from './wired-panel.module.css';

interface DelayMode extends NumberRange {
  readonly name: 'standard' | 'precise';
  readonly title: WiredTextKey;
  readonly scale: number;
  readonly unit: number;
}

const STANDARD: DelayMode = {
  name: 'standard',
  title: 'wiredfurni.params.delay.mode.standard',
  least: 0,
  most: 120,
  scale: 0.5,
  unit: 1,
};
const PRECISE: DelayMode = {
  name: 'precise',
  title: 'wiredfurni.params.delay.mode.precise',
  least: 0,
  most: 1200,
  scale: 0.05,
  unit: -50,
};
const TITLE = 'wiredfurni.params.delay.seconds';

export const DelaySection = (props: { readonly form: WiredForm }) => {
  const delay = (): number => props.form.settings().delay;
  const [mode, setMode] = createSignal(untrack(() => (delay() < 0 ? PRECISE : STANDARD)));
  const steps = (): number => Math.round(delay() / mode().unit);
  const write = (wanted: number): void => props.form.change({ delay: wanted === 0 ? 0 : wanted * mode().unit });
  const toggleMode = (): void => {
    const seconds = steps() * mode().scale;
    const next = mode() === STANDARD ? PRECISE : STANDARD;
    setMode(next);
    const wanted = Math.min(next.most, Math.round(seconds / next.scale));
    props.form.change({ delay: wanted === 0 ? 0 : wanted * next.unit });
  };
  return (
    <SliderSection
      label={props.form.text(TITLE)}
      range={mode()}
      value={steps()}
      aside={
        <button
          class={styles['pick']}
          type="button"
          title={props.form.text(mode().title)}
          aria-label={props.form.text(mode().title)}
          aria-pressed={mode() === PRECISE ? 'true' : 'false'}
          onClick={toggleMode}
        >
          <ArtIcon name={`delay-${mode().name}`} title={props.form.text(mode().title).charAt(0)} />
        </button>
      }
      onChange={write}
    />
  );
};
