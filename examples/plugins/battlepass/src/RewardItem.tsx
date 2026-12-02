import { BadgeImage, CurrencyIcon } from 'volt-plugin-sdk';
import type { VoltPluginApi } from 'volt-plugin-sdk';
import { CURRENCY_TYPES, type Reward } from './pass';

/** The picture of a reward and its amount or name, from the game data of the hotel. `small` is a reward that shares its card with others. */
export const RewardItem = ({ volt, reward, small }: { volt: VoltPluginApi; reward: Reward; small?: boolean }) => {
    const currency = CURRENCY_TYPES[reward.kind];
    const amount = reward.amount.toLocaleString();
    let picture;
    let label: string;
    let name: string;

    if (currency !== undefined) {
        picture = <CurrencyIcon type={currency} />;
        label = amount;
        name = volt.text('battlepass.reward.currency', { amount, name: volt.gameData.currency(currency).name });
    } else if (reward.kind === 'Badge') {
        picture = <BadgeImage code={reward.badge} />;
        label = volt.text('battlepass.reward.badge');
        name = volt.gameData.badge(reward.badge).name || reward.badge;
    } else {
        const furni = volt.gameData.furni(reward.furniClientId, reward.wallFurni ? 'wall' : 'floor');

        picture = furni?.iconUrl ? <img src={furni.iconUrl} alt="" draggable={false} /> : null;
        name = furni?.name || volt.text('battlepass.reward.unknown_furni');
        label = reward.amount > 1 ? volt.text('battlepass.reward.furni', { amount, name }) : name;
    }

    // Beside other rewards there is room for a number only. The name is in the tooltip.
    if (small) label = currency !== undefined ? amount : `${reward.amount}`;

    return (
        <div className="battlepass-reward" data-kind={reward.kind} data-small={small || undefined} title={name}>
            <div className="battlepass-reward__picture">{picture}</div>
            <div className="battlepass-reward__label">{label}</div>
        </div>
    );
};
