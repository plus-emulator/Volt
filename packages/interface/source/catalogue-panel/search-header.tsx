import { ArtIcon } from '../art-icon/art-icon.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './page-header.module.css';

interface SearchHeaderProps {
  readonly needle: string;
  readonly count: number;
  readonly locateImage: (path: string) => string;
}

export const SearchHeader = (props: SearchHeaderProps) => {
  const readText = useWindowTexts();
  return (
    <header class={styles['header']}>
      <img class={styles['backdrop']} src={props.locateImage('catalogue/catalog_header_roombuilder.gif')} alt="" />
      <span class={styles['icon']}>
        <ArtIcon name="pen" title="" />
      </span>
      <h3 class={styles['title']}>{readText('catalog.search.header')}</h3>
      <p class={styles['text']}>
        <StyledText name="catalog.search.results" values={{ count: props.count, needle: props.needle }} />
      </p>
    </header>
  );
};
