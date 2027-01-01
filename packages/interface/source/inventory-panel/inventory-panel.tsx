import { createMemo, lazy, Loading, Show } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { nameOptions } from '../name-options.ts';
import { NewThingsCount } from '../new-things-count/new-things-count.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProfileControls } from '../profile-controls.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { TradeControls } from '../trade-controls.ts';
import { MinimizedTrade } from '../trade-panel/minimized-trade.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { followTrades } from './follow-trades.ts';
import styles from './inventory-panel.module.css';
import { type InventoryControls, InventorySection } from './inventory-section.tsx';
import { OpenTrade } from './open-trade.tsx';

const NameWarning = lazy(() => import('../trade-panel/name-warning.tsx'), { export: 'NameWarning' });

interface InventoryPanelProps extends InventoryControls {
  readonly profile: Pick<ProfileControls, 'open'>;
  readonly friends: Pick<FriendsControls, 'friends'>;
  readonly trade: TradeControls;
  readonly wiredChests: WiredChestControls;
  readonly section: string | undefined;
  readonly onChooseSection: (section: string) => void;
  readonly onClose: () => void;
}

const SECTIONS = [
  { value: 'furniture', title: 'inventory.furni' },
  { value: 'pet', title: 'inventory.furni.tab.pets' },
  { value: 'badge', title: 'inventory.badges' },
  { value: 'bot', title: 'inventory.bots' },
] as const;

const INVENTORY_RULES: WindowRules = { size: [490, 342], place: [120, 150], isRefitted: true };

const TRADE_RULES: WindowRules = { ...INVENTORY_RULES, size: [490, 'auto'] };

export const InventoryPanel = (props: InventoryPanelProps) => {
  const readText = useWindowTexts();
  const section = () => SECTIONS.find(({ value }) => value === props.section)?.value ?? 'furniture';
  const { cancelTrade, cancelWiredTrade, isTrading, ownSide, partnerSide, wiredTrade } = followTrades(props, section);
  const rules = createMemo(() => (isTrading() ? TRADE_RULES : INVENTORY_RULES));
  const isTradeShown = () => wiredTrade() !== undefined || (section() === 'furniture' && partnerSide() !== undefined);
  return (
    <>
      <Panel title={readText('inventory.title')} rules={rules()} onClose={props.onClose}>
        <div class={styles['inventory']}>
          <fieldset class={styles['tabs']} disabled={isTrading()}>
            <TabBar tabs={nameOptions(SECTIONS, readText)} chosen={section()} onChoose={props.onChooseSection}>
              {(tab) => <NewThingsCount newThings={props.newThings.newThings} kinds={[tab]} />}
            </TabBar>
          </fieldset>
          <Show when={isTradeShown()}>
            <OpenTrade
              {...props}
              ownSide={ownSide()}
              partnerSide={partnerSide()}
              wiredTrade={wiredTrade()}
              onCancelTrade={cancelTrade}
              onCancelWiredTrade={cancelWiredTrade}
            />
          </Show>
          <Loading>
            <Show when={!isTradeShown()}>
              <InventorySection {...props} section={section()} />
            </Show>
          </Loading>
          <Show when={partnerSide() && !isTradeShown()}>
            <MinimizedTrade onContinue={() => props.onChooseSection('furniture')} onCancel={cancelTrade} />
          </Show>
        </div>
      </Panel>
      <LoadedPanel when={partnerSide()?.accountId}>
        {(partnerId) => (
          <NameWarning
            partnerId={partnerId()}
            room={props.room}
            friends={props.friends.friends}
            onOpenProfile={props.profile.open}
          />
        )}
      </LoadedPanel>
    </>
  );
};
