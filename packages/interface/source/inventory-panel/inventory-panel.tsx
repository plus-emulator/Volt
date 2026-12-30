import type { Trade } from '@volt/world';
import { createMemo, lazy, Loading, onCleanup, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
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
import { useWindowTexts } from '../window-texts.tsx';
import styles from './inventory-panel.module.css';
import { type InventoryControls, InventorySection } from './inventory-section.tsx';

const TradeSection = lazy(() => import('../trade-panel/trade-section.tsx'), { export: 'TradeSection' });
const NameWarning = lazy(() => import('../trade-panel/name-warning.tsx'), { export: 'NameWarning' });

interface InventoryPanelProps extends InventoryControls {
  readonly profile: Pick<ProfileControls, 'open'>;
  readonly friends: Pick<FriendsControls, 'friends'>;
  readonly trade: TradeControls;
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

const findSides = ({ ownSide, partnerSide }: Trade) => (ownSide && partnerSide ? { ownSide, partnerSide } : undefined);

export const InventoryPanel = (props: InventoryPanelProps) => {
  const readText = useWindowTexts();
  const section = () => SECTIONS.find(({ value }) => value === props.section)?.value ?? 'furniture';
  const sides = followSource(props.trade.trade, findSides);
  const shownSides = () => (section() === 'furniture' ? sides() : undefined);
  const isTrading = createMemo(() => sides() !== undefined);
  const rules = createMemo(() => (isTrading() ? TRADE_RULES : INVENTORY_RULES));
  onCleanup(() => {
    if (props.trade.trade.partnerSide) props.trade.commands.cancel();
  });
  return (
    <>
      <Panel title={readText('inventory.title')} rules={rules()} onClose={props.onClose}>
        <div class={styles['inventory']}>
          <fieldset class={styles['tabs']} disabled={isTrading()}>
            <TabBar tabs={nameOptions(SECTIONS, readText)} chosen={section()} onChoose={props.onChooseSection}>
              {(tab) => <NewThingsCount newThings={props.newThings.newThings} kinds={[tab]} />}
            </TabBar>
          </fieldset>
          <LoadedPanel when={shownSides()}>
            {(shown) => <TradeSection {...props} controls={props.trade} {...shown()} />}
          </LoadedPanel>
          <Loading>
            <Show when={!shownSides()}>
              <InventorySection {...props} section={section()} />
            </Show>
          </Loading>
          <Show when={sides() && !shownSides()}>
            <MinimizedTrade
              onContinue={() => props.onChooseSection('furniture')}
              onCancel={props.trade.commands.cancel}
            />
          </Show>
        </div>
      </Panel>
      <LoadedPanel when={sides()?.partnerSide.accountId}>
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
