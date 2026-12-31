import type { ExchangePart } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './exchange-parts.module.css';

interface ExchangePartCellProps {
  readonly part: ExchangePart;
  readonly describe: FurnitureDescriber;
  readonly onPress: (() => void) | undefined;
  readonly onRemove: (() => void) | undefined;
}

export const ExchangePartCell = (props: ExchangePartCellProps) => {
  const readText = useWindowTexts();
  const description = () => {
    const { furniture } = props.part;
    return furniture && props.describe({ ...furniture, state: furniture.posterId });
  };
  const title = () => description()?.title ?? readText('wiredcontracts.element.type.0');
  const picture = () => (
    <Show when={description()} fallback={<ArtIcon name="credit-pile" title={title()} />}>
      {(shown) => <img src={shown().iconUrl} alt={shown().title} />}
    </Show>
  );
  return (
    <li class={styles['part']}>
      <Show
        when={props.onPress}
        fallback={
          <span class={styles['face']} title={title()}>
            {picture()}
          </span>
        }
      >
        {(press) => (
          <button class={styles['face']} type="button" title={title()} aria-label={title()} onClick={() => press()()}>
            {picture()}
          </button>
        )}
      </Show>
      <Show when={props.onRemove}>
        {(remove) => (
          <button class={styles['remove']} type="button" aria-label={`Remove ${title()}`} onClick={() => remove()()}>
            <ArtIcon name="part-remove" title="×" />
          </button>
        )}
      </Show>
      <Show when={props.part.amount !== 1 || !props.part.furniture}>
        <span class={styles['amount']}>{props.part.amount}</span>
      </Show>
    </li>
  );
};
