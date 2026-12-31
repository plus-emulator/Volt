import type { ExchangePart, TransactionReward } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { ExchangeParts } from '../exchange-parts/exchange-parts.tsx';
import type { LinkControls } from '../link-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './reward-panel.module.css';

interface RewardPanelProps {
  readonly reward: TransactionReward;
  readonly loadDescriber: BuildingControls['loadDescriber'];
  readonly links: LinkControls;
  readonly onClose: () => void;
}

const RULES: WindowRules = { size: [276, 'auto'], place: 'center', margins: [33, 0, 0] };
const EARNINGS_LINK = 'habboUI/open/vault';
const INVENTORY_LINK = 'inventory/open';

export const RewardPanel = (props: RewardPanelProps) => {
  const readText = useWindowTexts();
  const describer = createMemo(() => props.loadDescriber());
  const hasCredits = () => props.reward.parts.some(({ furniture }) => !furniture);
  const openPart = ({ furniture }: ExchangePart): void =>
    props.links.follow(furniture ? INVENTORY_LINK : EARNINGS_LINK);
  return (
    <Panel title={readText('wiredrewards.title')} rules={RULES} onClose={props.onClose}>
      <div class={styles['reward']}>
        <p class={styles['message']}>{props.reward.text || readText('wiredrewards.desc_default')}</p>
        <ExchangeParts
          title={readText('wiredrewards.title')}
          parts={props.reward.parts}
          describe={describer()}
          onPress={openPart}
        />
        <Show when={hasCredits()}>
          <p class={styles['message']}>
            <StyledText name="wiredrewards.earnings" onFollow={() => props.links.follow(EARNINGS_LINK)} />
          </p>
        </Show>
        <PushButton onPress={() => props.onClose()}>{readText('wiredrewards.ok')}</PushButton>
      </div>
    </Panel>
  );
};
