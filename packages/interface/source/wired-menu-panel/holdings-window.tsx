import type { HoldingOwner } from '@volt/world';
import { createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { LIST_RULES } from '../wired-list/list-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import type { HoldingsSearch } from '../wired-menu-controls.ts';
import { HoldingRows } from './holding-rows.tsx';
import { EVERY_TYPE, HoldingsFilters } from './holdings-filters.tsx';
import styles from '../wired-list/wired-list.module.css';
import { FIRST_PAGE } from '../wired-list/page-field.tsx';
import { WiredPager } from '../wired-list/wired-pager.tsx';

interface HoldingsWindowProps {
  readonly controls: Pick<HotelControls, 'profile' | 'wired' | 'wiredMenu'>;
  readonly variableId: string;
  readonly onManage: (owner: HoldingOwner) => void;
  readonly onClose: () => void;
}

export const HoldingsWindow = (props: HoldingsWindowProps) => {
  const text = useWiredTexts();
  const { open: openProfile } = props.controls.profile.commands;
  const { wired } = props.controls.wired;
  const { commands, menu } = props.controls.wiredMenu;
  const holdings = followSource(menu, ({ content }) => content.holdings);
  const variables = followSource(wired, (source) => source.variables);
  const variable = () => variables().get(props.variableId);
  const page = () => (holdings()?.variableId === props.variableId ? holdings() : undefined);
  const [search, setSearch] = createSignal({ pageNumber: FIRST_PAGE, order: 0, holderType: EVERY_TYPE });
  const change = (wanted: Partial<HoldingsSearch>): void => {
    const next = { ...search(), pageNumber: FIRST_PAGE, ...wanted };
    setSearch(next);
    commands.searchHoldings({ ...next, variableId: props.variableId });
  };
  onSettled(() => change({}));
  return (
    <Panel title={text('wiredmenu.variable_management.title')} rules={LIST_RULES} onClose={props.onClose}>
      <div class={styles['window']}>
        <div class={styles['top']}>
          <p class={styles['note']} data-width="wide">
            {text('wiredmenu.variable_management.info').replaceAll('<br>', '\n')}
          </p>
          <span class={styles['refresh']}>
            <PushButton onPress={() => change({ pageNumber: search().pageNumber })}>
              {text('wiredmenu.list_view.refresh')}
            </PushButton>
          </span>
        </div>
        <HoldingsFilters variableName={variable()?.name ?? ''} search={search()} onChange={change} />
        <div class={styles['list']}>
          <HoldingRows
            variable={variable()}
            holdings={page()?.holdings ?? []}
            onManage={props.onManage}
            onOpenProfile={openProfile}
          />
        </div>
        <WiredPager
          textKey="wiredmenu.variable_management.bottom_text"
          countName="entries_count"
          page={page()}
          onTurn={(pageNumber) => change({ pageNumber })}
        />
      </div>
    </Panel>
  );
};
