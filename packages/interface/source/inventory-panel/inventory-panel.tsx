import { createMemo, lazy, Loading, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { nameOptions } from '../name-options.ts';
import { NewThingsCount } from '../new-things-count/new-things-count.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { MinimizedTrade } from '../trade-panel/minimized-trade.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { followTrades } from './follow-trades.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import styles from './inventory-panel.module.css';
import { InventorySection } from './inventory-section.tsx';
import { OpenTrade } from './open-trade.tsx';

const NameWarning = lazy(() => import('../trade-panel/name-warning.tsx'), { export: 'NameWarning' });

interface InventoryPanelProps {
  readonly controls: HotelControls;
  readonly canPlace: boolean;
  readonly onOpenShop: () => void;
  readonly onSell: (stack: FurnitureStack) => void;
  readonly section: string | undefined;
  readonly onChooseSection: (section: string) => void;
  readonly onClose: () => void;
}

const SECTIONS = [
  { value: 'furniture', title: 'inventory.furni' },
  { value: 'rental', title: 'inventory.rentables' },
  { value: 'pet', title: 'inventory.furni.tab.pets' },
  { value: 'badge', title: 'inventory.badges' },
  { value: 'bot', title: 'inventory.bots' },
] as const;

const INVENTORY_RULES: WindowRules = { size: [490, 342], place: [120, 150], isRefitted: true };

const TRADE_RULES: WindowRules = { ...INVENTORY_RULES, size: [490, 'auto'] };

export const InventoryPanel = (props: InventoryPanelProps) => {
  const readText = useWindowTexts();
  const section = () => SECTIONS.find(({ value }) => value === props.section)?.value ?? 'furniture';
  const { ownSide, partnerSide, wiredTrade, ...trades } = followTrades(props.controls, section);
  const rules = createMemo(() => (trades.isTrading() ? TRADE_RULES : INVENTORY_RULES));
  const isTradeShown = () => wiredTrade() !== undefined || (section() === 'furniture' && partnerSide() !== undefined);
  return (
    <>
      <Panel title={readText('inventory.title')} rules={rules()} onClose={props.onClose}>
        <div class={styles['inventory']}>
          <fieldset class={styles['tabs']} disabled={trades.isTrading()}>
            <TabBar tabs={nameOptions(SECTIONS, readText)} chosen={section()} onChoose={props.onChooseSection}>
              {(tab) => <NewThingsCount newThings={props.controls.newThings.newThings} kinds={[tab]} />}
            </TabBar>
          </fieldset>
          <Show when={isTradeShown()}>
            <OpenTrade
              controls={props.controls}
              ownSide={ownSide()}
              partnerSide={partnerSide()}
              wiredTrade={wiredTrade()}
              onCancelTrade={trades.cancelTrade}
              onCancelWiredTrade={trades.cancelWiredTrade}
            />
          </Show>
          <Loading>
            <Show when={!isTradeShown()}>
              <InventorySection
                controls={props.controls}
                canPlace={props.canPlace}
                section={section()}
                onOpenShop={props.onOpenShop}
                onSell={props.onSell}
              />
            </Show>
          </Loading>
          <Show when={partnerSide() && !isTradeShown()}>
            <MinimizedTrade onContinue={() => props.onChooseSection('furniture')} onCancel={trades.cancelTrade} />
          </Show>
        </div>
      </Panel>
      <LoadedPanel when={partnerSide()?.accountId}>
        {(partnerId) => <NameWarning partnerId={partnerId()} controls={props.controls} />}
      </LoadedPanel>
    </>
  );
};
