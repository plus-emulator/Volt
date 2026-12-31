import { For } from 'solid-js';
import { countPages } from '../count-pages.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import { FIRST_PAGE, PageField } from './page-field.tsx';
import styles from './wired-pager.module.css';

type PagerTextKey =
  'wiredchests.logs.bottom_text' | 'wiredmenu.logs_overview.bottom_text' | 'wiredmenu.variable_management.bottom_text';

interface WiredPagerProps {
  readonly textKey: PagerTextKey;
  readonly countName: string;
  readonly page: { readonly total: number; readonly pageNumber: number; readonly pageSize: number } | undefined;
  readonly onTurn: (pageNumber: number) => void;
}

interface TurnerProps {
  readonly name: string;
  readonly icons: readonly string[];
  readonly isDisabled: boolean;
  readonly onPress: () => void;
}

const Turner = (props: TurnerProps) => (
  <LookButton look="thick" label={props.name} isDisabled={props.isDisabled} onPress={props.onPress}>
    <span class={styles['icons']}>
      <For each={props.icons}>{(icon) => <span class={styles['icon']} data-icon={icon} />}</For>
    </span>
  </LookButton>
);

export const WiredPager = (props: WiredPagerProps) => {
  loadPanelArt('wired');
  const text = useWiredTexts();
  const pageNumber = () => props.page?.pageNumber ?? FIRST_PAGE;
  const lastPage = () => Math.max(FIRST_PAGE, props.page ? countPages(props.page) : FIRST_PAGE);
  const words = () =>
    text(props.textKey, { [props.countName]: props.page?.total ?? 0, page_count: lastPage() }).split('%page%');
  const isFirst = () => pageNumber() <= FIRST_PAGE;
  const isLast = () => pageNumber() >= lastPage();
  return (
    <div class={styles['pager']}>
      <span class={styles['turners']}>
        <Turner
          name="First page"
          icons={['left', 'left']}
          isDisabled={isFirst()}
          onPress={() => props.onTurn(FIRST_PAGE)}
        />
        <Turner
          name="Previous page"
          icons={['left']}
          isDisabled={isFirst()}
          onPress={() => props.onTurn(pageNumber() - 1)}
        />
      </span>
      <span class={styles['place']}>
        {words()[0]}
        <PageField pageNumber={pageNumber()} lastPage={lastPage()} onTurn={props.onTurn} />
        {words()[1]}
      </span>
      <span class={styles['turners']}>
        <Turner
          name="Next page"
          icons={['right']}
          isDisabled={isLast()}
          onPress={() => props.onTurn(pageNumber() + 1)}
        />
        <Turner
          name="Last page"
          icons={['right', 'right']}
          isDisabled={isLast()}
          onPress={() => props.onTurn(lastPage())}
        />
      </span>
    </div>
  );
};
