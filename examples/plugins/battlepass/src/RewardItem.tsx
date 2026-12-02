import { BadgeImage, CurrencyIcon, Flex, FurniImage, Text } from 'volt-plugin-sdk';
import type { VoltPluginApi } from 'volt-plugin-sdk';
import { CURRENCY_TYPES, type Reward } from './pass';

/** The picture and the name of a reward, from the game data of the hotel. */
export const RewardItem = ({ volt, reward }: { volt: VoltPluginApi; reward: Reward }) => {
    const currency = CURRENCY_TYPES[reward.kind];

    if (currency !== undefined)
        return (
            <Flex gap={1} center>
                <CurrencyIcon type={currency} />
                <Text small>{volt.text('battlepass.reward.currency', { amount: reward.amount, name: volt.gameData.currency(currency).name })}</Text>
            </Flex>
        );

    if (reward.kind === 'Badge') {
        const badge = volt.gameData.badge(reward.badge);

        return (
            <Flex gap={1} center>
                <div className="battlepass-reward-picture">
                    <BadgeImage code={reward.badge} />
                </div>
                <Text small>{volt.text('battlepass.reward.badge', { name: badge.name || reward.badge })}</Text>
            </Flex>
        );
    }

    const kind = reward.wallFurni ? 'wall' : 'floor';
    const furni = volt.gameData.furni(reward.furniClientId, kind);

    return (
        <Flex gap={1} center>
            <div className="battlepass-reward-picture">
                <FurniImage typeId={reward.furniClientId} kind={kind} />
            </div>
            <Text small>{volt.text('battlepass.reward.furni', { amount: reward.amount, name: furni?.name || volt.text('battlepass.reward.unknown_furni') })}</Text>
        </Flex>
    );
};
