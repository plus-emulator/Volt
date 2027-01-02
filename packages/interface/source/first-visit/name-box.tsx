import type { NameVerdict } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { NameChoice } from './create-name-choice.ts';
import styles from './name-box.module.css';

const FIELD_HINT = 'Enter name here';
const REFUSALS: Readonly<Record<Exclude<NameVerdict, 'free'>, string>> = {
  short: "OOPS! YOUR NAME'S TOO SHORT TO PRONOUNCE.",
  long: "OOPS! YOUR NAME'S TOO LONG TO REMEMBER",
  invalid: "OOPS! THINK HARDER - THAT'S NOT A VERY NICE NAME.",
  taken: "OOPS! SOMEONE'S ALREADY USING THAT NAME.",
};

export const NameBox = (props: { readonly choice: NameChoice }) => {
  return (
    <div class={styles['box']} data-refused={props.choice.refusal() ? '' : undefined}>
      <div class={styles['field']}>
        <TextField type="text" label={FIELD_HINT} text={props.choice.name()} onInput={props.choice.type} />
        <span class={styles['mark']}>
          <Switch>
            <Match when={props.choice.refusal()}>
              <ArtIcon name="first-visit-name-refused" title="!" />
            </Match>
            <Match when={props.choice.verdict() === 'free'}>
              <ArtIcon name="first-visit-name-free" title="✓" />
            </Match>
            <Match when={props.choice.name() !== ''}>
              <span class={styles['waiting']} />
            </Match>
          </Switch>
        </span>
      </div>
      <output class={styles['refusal']}>
        <Show when={props.choice.refusal()}>{(given) => REFUSALS[given()]}</Show>
      </output>
    </div>
  );
};
