import type { ExchangePart, TransactionReward } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './reward-panel.module.css';

interface RewardPanelProps {
  readonly reward: TransactionReward;
  readonly controls: Pick<WiredChestControls, 'building' | 'links'>;
  readonly onClose: () => void;
}

interface RewardCellProps {
  readonly part: ExchangePart;
  readonly describe: FurnitureDescriber;
  readonly onOpen: (link: string) => void;
}

const REWARD_RULES: WindowRules = { size: [276, 'auto'], place: 'center', margins: [40, 8, 15] };
const INVENTORY_LINK = 'inventory/open';
const EARNINGS_LINK = 'habboUI/open/vault';

const RewardCell = (props: RewardCellProps) => {
  const description = () => {
    const { furniture } = props.part;
    return furniture && props.describe({ ...furniture, state: furniture.posterId });
  };
  const title = () => description()?.title ?? 'Credits';
  const hasAmount = () => props.part.amount !== 1 || !props.part.furniture;
  return (
    <button
      class={styles['part']}
      type="button"
      title={title()}
      aria-label={`${props.part.amount} × ${title()}`}
      onClick={() => props.onOpen(props.part.furniture ? INVENTORY_LINK : EARNINGS_LINK)}
    >
      <Show when={description()} fallback={<ArtIcon name="credit-pile" title="" />}>
        {(shown) => <img src={shown().iconUrl} alt="" />}
      </Show>
      <Show when={hasAmount()}>
        <span class={styles['amount']}>{props.part.amount}</span>
      </Show>
    </button>
  );
};

export const RewardPanel = (props: RewardPanelProps) => {
  loadPanelArt('inventory');
  const readText = useWindowTexts();
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const hasCredits = () => props.reward.parts.some(({ furniture }) => !furniture);
  const follow = (link: string): void => props.controls.links.follow(link);
  return (
    <Panel title={readText('wiredrewards.title')} rules={REWARD_RULES} onClose={props.onClose}>
      <div class={styles['reward']}>
        <p>{props.reward.text || readText('wiredrewards.desc_default')}</p>
        <section class={styles['rule']} aria-label={readText('wiredrewards.title')}>
          <h3 class={styles['heading']}>{readText('wiredrewards.title')}</h3>
          <For each={props.reward.parts}>
            {(part) => <RewardCell part={part} describe={describer()} onOpen={follow} />}
          </For>
        </section>
        <Show when={hasCredits()}>
          <p>
            <StyledText name="wiredrewards.earnings" onFollow={() => follow(EARNINGS_LINK)} />
          </p>
        </Show>
        <PushButton onPress={props.onClose}>{readText('wiredrewards.ok')}</PushButton>
      </div>
    </Panel>
  );
};
