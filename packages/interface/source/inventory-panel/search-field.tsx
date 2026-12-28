import styles from './search-field.module.css';

interface SearchFieldProps {
  readonly label: string;
  readonly onSearch: (searchText: string) => void;
}

export const SearchField = (props: SearchFieldProps) => (
  <input
    class={styles['search']}
    type="search"
    placeholder={props.label}
    aria-label={props.label}
    onInput={(event) => props.onSearch(event.currentTarget.value)}
  />
);
