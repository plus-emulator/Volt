import { type SyntheticEvent, useState } from 'react';
import { BadgeImage } from 'volt-plugin-sdk';
import type { VoltPluginApi } from 'volt-plugin-sdk';
import { CURRENCY_TYPES, type Reward } from './pass';

/** A box of even width and height, so a centred picture starts on a whole pixel and stays sharp. */
const even = (size: number) => size + (size % 2);

/** A picture of the game data, drawn 1:1 in a box of even size. The size belongs to one address, so a new address starts fresh. */
export const PixelPicture = ({ src }: { src: string }) => {
    const [loaded, setLoaded] = useState<{ src: string; width: number; height: number } | null>(null);
    const size = loaded?.src === src ? loaded : null;
    const onLoad = (event: SyntheticEvent<HTMLImageElement>) => setLoaded({ src, width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight });

    if (!src) return null;

    return (
        <div className="battlepass-pixel-box" style={size ? { width: even(size.width), height: even(size.height) } : undefined}>
            <img src={src} alt="" draggable={false} onLoad={onLoad} />
        </div>
    );
};

/** The name of a reward with its amount, from the game data of the hotel. */
export const rewardName = (volt: VoltPluginApi, reward: Reward) => {
    const currency = CURRENCY_TYPES[reward.kind];
    const amount = reward.amount.toLocaleString();

    if (currency !== undefined) return volt.text('battlepass.reward.currency', { amount, name: volt.gameData.currency(currency).name });
    if (reward.kind === 'Badge') return volt.gameData.badge(reward.badge).name || reward.badge;

    const name = volt.gameData.furni(reward.furniClientId, reward.wallFurni ? 'wall' : 'floor')?.name || volt.text('battlepass.reward.unknown_furni');

    return reward.amount > 1 ? volt.text('battlepass.reward.furni', { amount, name }) : name;
};

/** The picture of a reward and its amount or name. `small` is a reward that shares its card with others. */
export const RewardItem = ({ volt, reward, small }: { volt: VoltPluginApi; reward: Reward; small?: boolean }) => {
    const currency = CURRENCY_TYPES[reward.kind];
    const amount = reward.amount.toLocaleString();
    const name = rewardName(volt, reward);
    let picture;
    let label: string;

    if (currency !== undefined) {
        picture = <PixelPicture src={volt.gameData.currency(currency).iconUrl} />;
        label = amount;
    } else if (reward.kind === 'Badge') {
        picture = <BadgeImage code={reward.badge} />;
        label = volt.text('battlepass.reward.badge');
    } else {
        picture = <PixelPicture src={volt.gameData.furni(reward.furniClientId, reward.wallFurni ? 'wall' : 'floor')?.iconUrl ?? ''} />;
        label = name;
    }

    // Beside other rewards there is room for a number only, and a badge has none. The name is in the tooltip.
    if (small) label = reward.kind === 'Badge' ? '' : amount;

    return (
        <div className="battlepass-reward" data-kind={reward.kind} data-small={small || undefined} title={name}>
            <div className="battlepass-reward__picture">
                <div className="battlepass-reward__plate">{picture}</div>
            </div>
            <div className="battlepass-reward__label">{label}</div>
        </div>
    );
};
