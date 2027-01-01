import { createHelpOpener } from '../help-page-opener.ts';
import { type HoldingOwner, PLAYER_HOLDER } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SearchingIcon } from '../searching-icon/searching-icon.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { followPlayerHoldings } from './follow-player-holdings.ts';
import { HoldingOwnerFacts } from './holding-owner-facts.tsx';
import styles from './player-holdings-window.module.css';
import { VariableValues } from './variable-values.tsx';

interface PlayerHoldingsWindowProps {
  readonly controls: Pick<HotelControls, 'openHelpPage' | 'profile' | 'wired' | 'wiredMenu'>;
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
      onHelp={createHelpOpener(props.controls, 'wct_uservars')}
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
        <HoldingOwnerFacts
          owner={props.owner}
          holdings={holdings()}
          onOpenProfile={props.controls.profile.commands.open}
        />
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
