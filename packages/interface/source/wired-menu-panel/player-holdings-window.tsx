import { type HoldingOwner, PLAYER_HOLDER } from '@volt/world';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SearchingIcon } from '../searching-icon/searching-icon.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { followPlayerHoldings } from './follow-player-holdings.ts';
import { HoldingOwnerFacts } from './holding-owner-facts.tsx';
import styles from './player-holdings-window.module.css';
import { VariableValues } from './variable-values.tsx';

interface PlayerHoldingsWindowProps {
  readonly controls: WiredMenuControls;
  readonly owner: HoldingOwner;
  readonly onClose: () => void;
}

const HOLDINGS_RULES: WindowRules = {
  size: [339, 512],
  place: [85, 46],
  margins: [33, 1, 1],
  resize: { height: [400, 650] },
};

export const PlayerHoldingsWindow = (props: PlayerHoldingsWindowProps) => {
  const text = useWiredTexts();
  const { holdings, values, isSearching, refresh, change } = followPlayerHoldings(props);
  return (
    <Panel
      title={text('wiredmenu.variable_management_detail.title')}
      rules={HOLDINGS_RULES}
      onHelp={props.controls.openHoldingsHelp}
      onClose={props.onClose}
    >
      <div class={styles['window']}>
        <div class={styles['top']}>
          <p class={styles['note']}>{text('wiredmenu.variable_management_detail.info')}</p>
          <PushButton onPress={refresh}>{text('wiredmenu.list_view.refresh')}</PushButton>
          <span class={styles['searching']}>
            <SearchingIcon isSearching={isSearching()} />
          </span>
        </div>
        <HoldingOwnerFacts owner={props.owner} holdings={holdings()} onOpenProfile={props.controls.openProfile} />
        <VariableValues
          title={text('wiredmenu.variable_management_detail.variables')}
          controls={props.controls}
          holder={PLAYER_HOLDER}
          values={values()}
          isKeptOnly
          onChange={change}
        />
      </div>
    </Panel>
  );
};
