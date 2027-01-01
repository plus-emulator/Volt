import { createSignal } from 'solid-js';
import { CREDITS_IMAGE, findPointsName, locatePointsImage } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChestWindowProps } from './chest-window-props.ts';
import { closeOnNews } from './close-on-news.ts';
import { followCapacity } from './follow-capacity.ts';
import { PurchaseWindow } from './purchase-window.tsx';
import { UpgradeAmount } from './upgrade-amount.tsx';

const PRICE_PER_UPGRADE = 10;
const CREDITS = -1;
const DIAMONDS = 5;

export const CapacityWindow = (props: ChestWindowProps) => {
  const readText = useWindowTexts();
  const { isStarter, most, step, upgradesLeft } = followCapacity(props);
  const [wantedUpgrades, setWantedUpgrades] = createSignal(1);
  const closeAfter = closeOnNews(
    props.controls.wiredChests,
    ({ kind }) => kind === 'upgraded',
    () => props.onClose(),
  );
  const upgrades = () => Math.max(1, Math.min(wantedUpgrades(), upgradesLeft()));
  const extra = () => upgrades() * step();
  const cost = () => upgrades() * PRICE_PER_UPGRADE;
  const affordable = followSource(props.controls.purse, ({ credits, points }) =>
    Math.min(credits, points.get(DIAMONDS) ?? 0),
  );
  const problem = (): string | undefined => {
    if (isStarter()) return readText('wiredchests.upgrade.error.reason.rookie_chest');
    if (upgradesLeft() === 0) return readText('wiredchests.upgrade.error.reason.at_capacity');
    return cost() > affordable() ? readText('wiredchests.upgrade.error.reason.not_enough_currency') : undefined;
  };
  const describeProblem = (): string | undefined => {
    const reason = problem();
    return reason && readText('wiredchests.upgrade.error', { reason });
  };
  return (
    <PurchaseWindow
      {...props}
      problem={describeProblem()}
      amount={upgrades()}
      price={
        <>
          <b>{cost()}</b>
          <img src={props.controls.locateImage(CREDITS_IMAGE)} alt={findPointsName(CREDITS)} />
          <b>+ {cost()}</b>
          <img src={props.controls.locateImage(locatePointsImage(DIAMONDS))} alt={findPointsName(DIAMONDS)} />
        </>
      }
      onBuy={() => closeAfter(() => props.controls.wiredChests.commands.upgrade(props.chest.furnitureId, upgrades()))}
    >
      <h4>{readText('wiredchests.upgrade.capacity.extra', { purchase_capacity: extra() })}</h4>
      <p>{readText('wiredchests.upgrade.capacity.current', { current_capacity: most() })}</p>
      <p>{readText('wiredchests.upgrade.capacity.new', { new_capacity: most() + extra() })}</p>
      <UpgradeAmount amount={upgrades()} most={upgradesLeft()} onChange={setWantedUpgrades} />
    </PurchaseWindow>
  );
};
