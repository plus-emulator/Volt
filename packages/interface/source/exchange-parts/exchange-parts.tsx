import type { ExchangePart, ExchangeRule } from '@volt/world';
import { For, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './exchange-parts.module.css';

interface ExchangePartsProps {
  readonly parts: ExchangeRule;
  readonly describe: FurnitureDescriber;
  readonly onRemove?: (part: ExchangePart) => void;
}

interface PartTextProps {
  readonly part: ExchangePart;
  readonly describe: FurnitureDescriber;
}

const PartText = (props: PartTextProps) => (
  <Show when={props.part.furniture} fallback={`${props.part.amount.toLocaleString()} credits`}>
    {(furniture) => {
      const description = () => props.describe({ ...furniture(), state: furniture().posterId });
      return (
        <>
          <img class={styles['icon']} src={description().iconUrl} alt="" />
          {props.part.amount.toLocaleString()} × {description().title}
        </>
      );
    }}
  </Show>
);

export const ExchangeParts = (props: ExchangePartsProps) => (
  <ul class={styles['parts']}>
    <For each={props.parts}>
      {(part) => (
        <li class={styles['part']}>
          <PartText part={part} describe={props.describe} />
          <Show when={props.onRemove}>
            {(remove) => (
              <PushButton label="Remove" onPress={() => remove()(part)}>
                ×
              </PushButton>
            )}
          </Show>
        </li>
      )}
    </For>
  </ul>
);
