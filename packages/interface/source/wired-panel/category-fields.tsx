import { Match, Show, Switch } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import { SliderField } from '../slider-field/slider-field.tsx';
import type { WiredDescription } from '../wired-boxes/wired-description.ts';
import type { WiredForm } from './wired-form.ts';

const LONGEST_DELAY_SECONDS = 60;
const EXACT_STEP_SECONDS = 0.05;
const HALVES_PER_SECOND = 2;
const MILLISECONDS = 1000;
const NO_THINGS = 'things';

const THINGS: ReadonlyMap<number, string> = new Map([
  [1, 'furniture'],
  [2, 'avatars'],
  [3, 'variables'],
]);

const readDelay = (delay: number): number => (delay < 0 ? -delay / MILLISECONDS : delay / HALVES_PER_SECOND);

const writeDelay = (seconds: number): number => {
  const halves = seconds * HALVES_PER_SECOND;
  return Number.isInteger(halves)
    ? halves
    : -Math.round(seconds / EXACT_STEP_SECONDS) * EXACT_STEP_SECONDS * MILLISECONDS;
};

const nameQuantifiers = (quantified: number, isNegative: boolean) => {
  const things = THINGS.get(quantified) ?? NO_THINGS;
  const titles = isNegative
    ? [`At least one of the ${things} does not match`, `None of the ${things} match`]
    : [`All of the ${things} match`, `At least one of the ${things} matches`];
  return titles.map((title, value) => ({ value, title }));
};

interface CategoryFieldsProps {
  readonly form: WiredForm;
  readonly description: WiredDescription;
}

export const CategoryFields = (props: CategoryFieldsProps) => (
  <Switch>
    <Match when={props.form.box.category === 'action' && !props.description.isImmediate}>
      <SliderField
        title="Wait in seconds"
        most={LONGEST_DELAY_SECONDS}
        step={1 / HALVES_PER_SECOND}
        exactStep={EXACT_STEP_SECONDS}
        value={readDelay(props.form.settings().delay)}
        onChange={(seconds) => props.form.change({ delay: Math.round(writeDelay(seconds)) })}
      />
    </Match>
    <Match when={props.form.box.category === 'condition'}>
      <Show when={props.form.box.quantified > 0}>
        <RadioField
          title="The condition is true if"
          options={nameQuantifiers(props.form.box.quantified, props.form.box.isNegative)}
          value={props.form.settings().quantifier}
          onChange={(quantifier) => props.form.change({ quantifier })}
        />
      </Show>
    </Match>
    <Match when={props.form.box.category === 'selector'}>
      <CheckField
        title="Keep only what was selected before"
        isChecked={props.form.settings().isFilter}
        onChange={(isFilter) => props.form.change({ isFilter })}
      />
      <CheckField
        title="Select everything else instead"
        isChecked={props.form.settings().isInverted}
        onChange={(isInverted) => props.form.change({ isInverted })}
      />
    </Match>
  </Switch>
);
