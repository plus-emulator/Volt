import type { OwnMarketOffer } from '@volt/world';
import { createSignal } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { SearchField } from '../search-row/search-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './own-offers.module.css';

const LONGEST_QUERY = 40;

type OfferStatus = OwnMarketOffer['status'];

interface OwnOfferFiltersProps {
  readonly status: OfferStatus;
  readonly onStatus: (status: OfferStatus) => void;
  readonly onSearch: (query: string) => void;
}

export const OwnOfferFilters = (props: OwnOfferFiltersProps) => {
  const readText = useWindowTexts();
  const etchedField = useEtchedField();
  const [query, setQuery] = createSignal('');
  const search = () => props.onSearch(query().toLowerCase());
  return (
    <div class={[styles['filters'], etchedField]}>
      <SelectField
        look="boxed"
        title="Status"
        isTitleHidden
        options={[
          { value: 'open', title: readText('shop.marketplace.own.offers.category.open') },
          { value: 'sold', title: readText('shop.marketplace.own.offers.category.sold') },
          { value: 'expired', title: readText('shop.marketplace.own.offers.category.expired') },
        ]}
        value={props.status}
        onChange={props.onStatus}
      />
      <SearchField
        label={readText('catalog.search')}
        text={query()}
        longestText={LONGEST_QUERY}
        onInput={setQuery}
        onEnter={search}
        onClear={() => {
          setQuery('');
          props.onSearch('');
        }}
      />
      <PushButton onPress={search}>{readText('generic.search')}</PushButton>
    </div>
  );
};
