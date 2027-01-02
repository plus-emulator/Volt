import { CheckField, SelectField } from '@volt/plugin-api';
import { createMemo, Show } from 'solid-js';
import type { Choice } from '../create-choice.ts';
import type { PluginWords } from '../create-words.ts';
import { nameLanguage } from '../languages.ts';
import styles from './translator-settings.module.css';

interface TranslatorSettingsProps {
  readonly choice: Choice;
  readonly say: PluginWords['say'];
}

const isSameList = (first: readonly string[], second: readonly string[]): boolean => first.join() === second.join();

const describeLanguage = (code: string, reader: string): string => {
  const ownName = nameLanguage(code, code);
  const readName = nameLanguage(code, reader);
  return ownName === readName ? ownName : `${ownName} - ${readName}`;
};

export const TranslatorSettings = (props: TranslatorSettingsProps) => {
  const reader = createMemo(() => props.choice.state()?.language ?? '');
  const codes = createMemo(() => props.choice.state()?.languages ?? [], { equals: isSameList });
  const options = createMemo(() =>
    codes()
      .map((value) => ({ value, title: describeLanguage(value, reader()) }))
      .toSorted((first, second) => first.title.localeCompare(second.title)),
  );
  return (
    <Show when={props.choice.state()}>
      {(state) => (
        <fieldset class={styles['settings']}>
          <legend class={styles['title']}>{props.say('title')}</legend>
          <Show when={state().mode !== 'Off'} fallback={<p class={styles['note']}>{props.say('off')}</p>}>
            <SelectField
              title={props.say('language')}
              options={options()}
              value={props.choice.shown()?.language ?? ''}
              onChange={(language) => props.choice.pick({ language })}
            />
            <p class={styles['note']}>{props.say(`language.${state().mode.toLowerCase()}`)}</p>
            <Show when={state().mode !== 'Ui'}>
              <CheckField
                title={props.say('chat')}
                isChecked={props.choice.shown()?.chat ?? false}
                onChange={(chat) => props.choice.pick({ chat })}
              />
              <p class={[styles['note'], styles['mouse']]}>{props.say('original.mouse')}</p>
              <p class={[styles['note'], styles['touch']]}>{props.say('original.touch')}</p>
            </Show>
          </Show>
        </fieldset>
      )}
    </Show>
  );
};
