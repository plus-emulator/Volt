import { For } from 'solid-js';
import styles from './billboard-form.module.css';
import { BILLBOARD_KEYS, type BillboardKey, type BillboardTexts } from './billboard-texts.ts';

interface BillboardFormProps {
  readonly texts: BillboardTexts;
  readonly onChange: (key: BillboardKey, text: string) => void;
}

const LONGEST_VALUE = 500;

const refuseLineBreak = (event: InputEvent): void => {
  if (event.inputType === 'insertLineBreak') event.preventDefault();
};

export const BillboardForm = (props: BillboardFormProps) => (
  <div class={styles['form']}>
    <For each={BILLBOARD_KEYS}>
      {(key) => (
        <label class={styles['element']}>
          <span class={styles['key']}>{key}</span>
          <textarea
            class={styles['value']}
            maxlength={LONGEST_VALUE}
            spellcheck="false"
            value={props.texts[key]}
            onBeforeInput={refuseLineBreak}
            onInput={(event) => props.onChange(key, event.currentTarget.value.replaceAll(/[\t\r\n]/g, ''))}
          />
        </label>
      )}
    </For>
  </div>
);
