import { type ExchangePart, type ExchangeRule, MOST_PARTS } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ExchangeParts } from '../exchange-parts/exchange-parts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './contract-panel.module.css';
import { PartEditor } from './part-editor.tsx';

interface RuleEditorProps {
  readonly title: string;
  readonly rule: ExchangeRule;
  readonly building: BuildingControls;
  readonly canChange: boolean;
  readonly onChange: (rule: ExchangeRule) => void;
  readonly onRemove?: (() => void) | undefined;
}

export const RuleEditor = (props: RuleEditorProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  const [isAdding, setIsAdding] = createSignal(false);
  const add = (part: ExchangePart): void => {
    setIsAdding(false);
    props.onChange([...props.rule, part]);
  };
  const remove = (part: ExchangePart): void => props.onChange(props.rule.filter((listed) => listed !== part));
  return (
    <section class={styles['rule']}>
      <h3 class={styles['title']}>{props.title}</h3>
      <Show when={props.rule.length > 0} fallback={<p class={styles['text']}>Nothing yet.</p>}>
        <ExchangeParts parts={props.rule} describe={describer()} {...(props.canChange ? { onRemove: remove } : {})} />
      </Show>
      <Show when={isAdding()}>
        <PartEditor loadSearch={props.building.loadSearch} onAdd={add} onCancel={() => setIsAdding(false)} />
      </Show>
      <Show when={props.canChange && !isAdding()}>
        <ButtonRow>
          <Show when={props.onRemove}>
            {(removeRule) => <PushButton onPress={() => removeRule()()}>Remove this payment</PushButton>}
          </Show>
          <Show when={props.rule.length < MOST_PARTS}>
            <PushButton onPress={() => setIsAdding(true)}>Add furniture or credits</PushButton>
          </Show>
        </ButtonRow>
      </Show>
    </section>
  );
};
