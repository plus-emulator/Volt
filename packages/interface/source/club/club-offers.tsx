import type { ClubOffer } from '@volt/world';
import { For } from 'solid-js';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { describeDate } from '../describe-time.ts';
import { SelectableRow } from '../selectable-row/selectable-row.tsx';
import styles from './club-page.module.css';

interface ClubOffersProps {
  readonly offers: readonly ClubOffer[];
  readonly selectedId: number | undefined;
  readonly locateImage: (path: string) => string;
  readonly onSelect: (offerId: number) => void;
}

const describeLength = ({ extraDays, months }: ClubOffer): string =>
  [months > 0 && `${months} ${months === 1 ? 'month' : 'months'}`, extraDays > 0 && `${extraDays} days`]
    .filter(Boolean)
    .join(' and ');

export const ClubOffers = (props: ClubOffersProps) => (
  <ul class={styles['offers']}>
    <For each={props.offers} keyed={({ id }) => id}>
      {(offer) => (
        <li>
          <SelectableRow
            label={describeLength(offer())}
            isSelected={offer().id === props.selectedId}
            onSelect={() => props.onSelect(offer().id)}
          >
            <span class={styles['offer']}>
              <strong>{describeLength(offer())}</strong>
              <span>until {describeDate(offer().endsOn)}</span>
              <strong class={styles['price']}>
                <PriceTag price={offer()} locateImage={props.locateImage} />
              </strong>
            </span>
          </SelectableRow>
        </li>
      )}
    </For>
  </ul>
);
