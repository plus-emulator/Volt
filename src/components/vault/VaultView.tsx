import {
    ClaimIncomeRewardComposer,
    GetCommunication,
    GetIncomeRewardStatusComposer,
    GetSessionDataManager,
    IIncomeReward,
    IncomeRewardClaimResponseEvent,
    IncomeRewardNotificationEvent,
    IncomeRewardStatusEvent,
    VoltEventType
} from '@volt/renderer';
import { CSSProperties, FC, ReactElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { GetConfigurationValue, IsTouchLayout, LocalizeText, SendMessageComposer, useVoltLayout } from '../../api';
import imgAchievements from '../../assets/images/vault/achievements.png';
import imgAgency from '../../assets/images/vault/agency.png';
import imgBonusbag from '../../assets/images/vault/bonusbag.png';
import imgDailygift from '../../assets/images/vault/dailygift.png';
import imgDonations from '../../assets/images/vault/donations.png';
import imgCredit from '../../assets/images/vault/earnings-credit.png';
import imgDucket from '../../assets/images/vault/earnings-ducket.png';
import imgPresent from '../../assets/images/vault/earnings-present.png';
import imgGames from '../../assets/images/vault/games.png';
import imgHcpayday from '../../assets/images/vault/hcpayday.png';
import imgLevel from '../../assets/images/vault/levelprogression.png';
import imgMarketplace from '../../assets/images/vault/marketplace.png';
import imgSnowstorm from '../../assets/images/vault/snowstorm.png';
import imgSurprise from '../../assets/images/vault/surprise.png';
import imgWiredChest from '../../assets/images/vault/wiredchest.png';
import { VoltCardHeaderView, VoltCardView } from '../../common';
import { NativeText } from '../../common/native-text/NativeText';
import { useMessageEvent, useNotification, usePurse, useVoltEvent } from '../../hooks';
import { useThemeLookActive } from '../../plugins/useThemeLookActive';
import { useVaultWindowStore } from '../../state';

const localizeWithFallback = (key: string, fallback: string) =>
{
    const text = LocalizeText(key);
    return text && text !== key ? text : fallback;
};

// A native slot of a row: duckets and credits are the two fixed icons of vault_view_xml, the product slot counts bonus-bag style items.
type SlotKind = 'duckets' | 'credits' | 'product';

interface EarningCategory {
    // The reward category byte of the income reward packets.
    id: number;
    // Standard gamedata localization key (ExternalTexts). 'label' is only the
    // fallback shown when the key is missing in the active texts.
    textKey: string;
    label: string;
    img: string;
    // The slots vault_view_xml lays out for the row.
    slots: SlotKind[];
    // The static_bitmap y inside the label box.
    iconTop?: number;
    // The setting that shows the row. Rewards that can be claimed always show it.
    shownBy?: string;
}

const CLAIM_ALL = -1;
const WIRED_CHESTS = 12;
const DUCKETS = 0;
const CREDITS = 1;

// vault_view_xml order. Amounts and the claimable state come from the server (IncomeRewardStatusEvent).
const CATEGORIES: EarningCategory[] = [
    { id: 1, textKey: 'earnings.dailygift.label', label: 'Daily gift', img: imgDailygift, slots: ['duckets'] },
    { id: 11, textKey: 'earnings.games.label', label: 'Games', img: imgGames, slots: ['credits'], shownBy: 'wired.game_earnings' },
    { id: WIRED_CHESTS, textKey: 'earnings.wiredchest.label', label: 'Wired chests', img: imgWiredChest, slots: ['credits'], iconTop: 2 },
    { id: 2, textKey: 'earnings.achievements.label', label: 'Achievements', img: imgAchievements, slots: ['duckets', 'credits'] },
    { id: 3, textKey: 'earnings.marketplace.label', label: 'Marketplace', img: imgMarketplace, slots: ['credits'] },
    { id: 4, textKey: 'earnings.hc.label', label: 'HC payday bonus', img: imgHcpayday, slots: ['credits'] },
    { id: 5, textKey: 'earnings.levelprogression.label', label: 'Level progression', img: imgLevel, slots: ['duckets', 'credits'] },
    { id: 8, textKey: 'earnings.donations.label', label: 'Donations', img: imgDonations, slots: ['credits'] },
    { id: 7, textKey: 'earnings.bonusbag.label', label: 'Bonus bag', img: imgBonusbag, slots: ['product'] },
    { id: 9, textKey: 'earnings.surpriseboxes.label', label: 'Surprise boxes', img: imgSurprise, slots: ['duckets', 'credits'] },
    { id: 10, textKey: 'earnings.snowstorm.label', label: 'Snowstorm', img: imgSnowstorm, slots: ['duckets', 'product'], shownBy: 'games_icon_enabled' },
    { id: 13, textKey: 'earnings.agency.label', label: 'Agencies', img: imgAgency, slots: ['credits'], iconTop: 3, shownBy: 'wired.game_earnings' }
];

interface Slot {
    id: string;
    amount: number;
    icon: ReactElement;
}

const nativeIcon = (src: string, size: number, className = '') => (
    <img alt="" className={`volt-vault-air__icon ${className}`} draggable={false} height={size} src={src} width={size} />
);

const sumOf = (rewards: IIncomeReward[], type: number) =>
    rewards.filter((reward) => reward.rewardType === type).reduce((sum, reward) => sum + reward.amount, 0);

const buildSlots = (category: EarningCategory, rewards: IIncomeReward[]): Slot[] =>
    category.slots.map((kind) =>
    {
        if (kind === 'duckets') return { id: kind, amount: sumOf(rewards, DUCKETS), icon: nativeIcon(imgDucket, 22) };
        if (kind === 'credits') return { id: kind, amount: sumOf(rewards, CREDITS), icon: nativeIcon(imgCredit, 22) };

        return { id: kind, amount: rewards.filter((reward) => !!reward.productCode).length, icon: nativeIcon(imgPresent, 24, 'is-product') };
    });

// Like Habbo, a category can be claimed while it holds duckets, credits or a product.
const isClaimable = (rewards: IIncomeReward[]) =>
    rewards.some((reward) => ((reward.rewardType === DUCKETS || reward.rewardType === CREDITS) && reward.amount > 0) || !!reward.productCode);

const WINDOW_WIDTH = 422;
const ROW_PITCH = 37;
// vault_view_xml: 422x536 for twelve rows, 37px per row; the window is as tall as the rows it shows.
const windowHeight = (rows: number) => 92 + ROW_PITCH * rows;

/** static_bitmap 32x32 at (1,top): the bitmap sits in the middle of it, rounded down. */
const CategoryIcon: FC<{ src: string; top?: number }> = ({ src, top = 1 }) =>
{
    const [size, setSize] = useState<[number, number]>([32, 32]);

    return (
        <img
            alt=""
            className="volt-vault-air__category-icon"
            draggable={false}
            src={src}
            style={{ left: -4 + Math.floor((32 - size[0]) / 2), top: top - 5 + Math.floor((32 - size[1]) / 2) }}
            onLoad={(event) => setSize([event.currentTarget.naturalWidth, event.currentTarget.naturalHeight])}
        />
    );
};

interface VaultButtonProps {
    label: string;
    disabled: boolean;
    kind: 'claim' | 'claim-all';
    style: CSSProperties;
    onClick: () => void;
}

/** button (shiny, 60x28) and button_thick (shiny thick, 73x30): the label is a v75 raster over the skin. */
const VaultButton: FC<VaultButtonProps> = ({ label, disabled, kind, style, onClick }) => (
    <button className={`volt-vault-air__button is-${kind}`} disabled={disabled} style={style} type="button" onClick={onClick}>
        <NativeText
            background={0xffffff}
            className="volt-vault-air__button-label"
            overrides={disabled ? { color: 0x777777 } : undefined}
            text={label}
            textStyle={kind === 'claim' ? 'u_regular' : 'u_bold'}
        />
    </button>
);

export const VaultView: FC<{}> = () =>
{
    const themed = useThemeLookActive();
    const touch = IsTouchLayout(useVoltLayout());
    const isVisible = useVaultWindowStore((state) => state.isVisible);
    const changeVisibility = useVaultWindowStore((state) => state.setVisible);
    const [rewards, setRewards] = useState<IIncomeReward[]>([]);
    // The wired chest row appears with its first rewards and stays until the window closes.
    const [hasWiredChests, setHasWiredChests] = useState(false);
    // The categories with a claim in flight; CLAIM_ALL stands for a claim of every category.
    const [pending, setPending] = useState<ReadonlySet<number>>(new Set());
    const pendingRef = useRef<ReadonlySet<number>>(pending);
    const rewardsRef = useRef<IIncomeReward[]>(rewards);
    const { getCurrencyAmount } = usePurse();
    const { showConfirm = null } = useNotification();
    const getCurrencyRef = useRef(getCurrencyAmount);

    // Read by callbacks that run after a click or a confirm dialog; refreshed before any of them can run.
    useLayoutEffect(() =>
    {
        getCurrencyRef.current = getCurrencyAmount;
        pendingRef.current = pending;
        rewardsRef.current = rewards;
    });

    const rewardsByCategory = useMemo(() =>
    {
        const map = new Map<number, IIncomeReward[]>();

        for (const reward of rewards) map.set(reward.rewardCategory, [...(map.get(reward.rewardCategory) ?? []), reward]);

        return map;
    }, [rewards]);

    const visibleCategories = useMemo(
        () =>
            CATEGORIES.filter(({ id, shownBy }) =>
                id === WIRED_CHESTS
                    ? hasWiredChests
                    : !shownBy || GetConfigurationValue<boolean>(shownBy, false) || isClaimable(rewardsByCategory.get(id) ?? [])
            ),
        [hasWiredChests, rewardsByCategory]
    );

    const anyClaimable = useMemo(
        () => [...rewardsByCategory].some(([category, list]) => isClaimable(list) && !pending.has(category)),
        [rewardsByCategory, pending]
    );

    const commitPending = useCallback((next: ReadonlySet<number>) =>
    {
        pendingRef.current = next;
        setPending(next);
    }, []);

    useMessageEvent<IncomeRewardStatusEvent>(
        IncomeRewardStatusEvent,
        useCallback((event: IncomeRewardStatusEvent) =>
        {
            const next = event.getParser()?.rewards ?? [];

            setRewards(next);

            if (isClaimable(next.filter((reward) => reward.rewardCategory === WIRED_CHESTS))) setHasWiredChests(true);
        }, [])
    );

    // New earnings while the window is open: ask for the fresh amounts, like Habbo.
    useMessageEvent<IncomeRewardNotificationEvent>(
        IncomeRewardNotificationEvent,
        useCallback(() =>
        {
            if (useVaultWindowStore.getState().isVisible) SendMessageComposer(new GetIncomeRewardStatusComposer());
        }, [])
    );

    // A closed window forgets claims that were in flight. The store calls this in the same task as the close, not after the next commit.
    useEffect(() => useVaultWindowStore.subscribe((state, previous) =>
    {
        if (state.isVisible || !previous.isVisible) return;

        setHasWiredChests(false);
        commitPending(new Set());
    }), [commitPending]);

    // A dropped connection ends the claims in flight. The vault jobs end the dialogs that were asked before it.
    useVoltEvent(
        VoltEventType.CONNECTION_STATE_CHANGED,
        useCallback(() =>
        {
            if (GetCommunication().connection.connectionState.phase === 'connected') return;

            commitPending(new Set());
        }, [commitPending])
    );

    // A paid claim empties what it covered; a refused one only releases its button.
    useMessageEvent<IncomeRewardClaimResponseEvent>(
        IncomeRewardClaimResponseEvent,
        useCallback((event: IncomeRewardClaimResponseEvent) =>
        {
            const parser = event.getParser();

            if (!parser) return;

            const category = parser.rewardCategory;

            if (parser.result) setRewards((previous) => (category === CLAIM_ALL ? [] : previous.filter((reward) => reward.rewardCategory !== category)));

            const next = new Set(pendingRef.current);

            next.delete(category);
            commitPending(next);
        }, [commitPending])
    );

    // Ask the server for fresh earnings every time the window opens.
    useEffect(() =>
    {
        if (isVisible) SendMessageComposer(new GetIncomeRewardStatusComposer());
    }, [isVisible]);

    // What a claim asked for: it only counts while the window is still the same opening, the same signed-in user and the same connection.
    const captureAsk = useCallback(() =>
    {
        const openId = useVaultWindowStore.getState().openId;
        const userId = GetSessionDataManager().userId;

        return () =>
        {
            const { isVisible, openId: currentOpenId } = useVaultWindowStore.getState();

            return isVisible && currentOpenId === openId && GetSessionDataManager().userId === userId;
        };
    }, []);

    const ducketsIn = useCallback((category: number) =>
        sumOf(rewardsRef.current.filter((reward) => category === CLAIM_ALL || reward.rewardCategory === category), DUCKETS), []);

    // Habbo asks before a claim that would push the duckets over the soft limit (earning.exceeding_limit). The approval is for the numbers shown when it
    // was asked: if the earnings or the purse changed while the dialog was open, the claim asks again instead of sending under the old approval.
    const confirmDucketLimit = useCallback(
        (isCurrent: () => boolean, readDuckets: () => number, perform: () => void) =>
        {
            const ask = () =>
            {
                if (!isCurrent()) return;

                const softLimit = GetConfigurationValue<number>('duckets.soft_limit', 2147483647);
                const amount = readDuckets();
                const purse = getCurrencyRef.current(0);

                if (amount > 0 && amount + purse > softLimit)
                {
                    let isDone = false;

                    showConfirm(
                        localizeWithFallback(
                            'earning.exceeding_limit',
                            'You are exceeding the ducket limit by claiming these earnings. This means some duckets will be lost, are you sure you want to continue?'
                        ),
                        () =>
                        {
                            if (isDone) return;

                            isDone = true;

                            if (!isCurrent()) return;

                            if (readDuckets() !== amount || getCurrencyRef.current(0) !== purse)
                            {
                                ask();

                                return;
                            }

                            perform();
                        },
                        null,
                        null,
                        null,
                        LocalizeText('generic.alert.title')
                    );

                    return;
                }

                perform();
            };

            ask();
        },
        [showConfirm]
    );

    // The button is disabled the moment the claim is sent; the answer (or closing the window) releases it. A claim of everything blocks the rows and
    // waits for the rows in flight.
    const startPending = useCallback((category: number) =>
    {
        const current = pendingRef.current;

        if (category === CLAIM_ALL ? current.size > 0 : current.has(category) || current.has(CLAIM_ALL)) return false;

        commitPending(new Set(current).add(category));

        return true;
    }, [commitPending]);

    // A confirmed claim runs later than the click: it only counts if it is still the asking opening, user and connection, and there is still
    // something to claim.
    const claim = useCallback(
        (category: number) =>
        {
            const isCurrent = captureAsk();
            const covered = () => rewardsRef.current.filter((reward) => category === CLAIM_ALL || reward.rewardCategory === category);

            confirmDucketLimit(
                isCurrent,
                () => ducketsIn(category),
                () =>
                {
                    if (!isCurrent() || !isClaimable(covered()) || !startPending(category)) return;

                    SendMessageComposer(new ClaimIncomeRewardComposer(category));
                }
            );
        },
        [captureAsk, confirmDucketLimit, ducketsIn, startPending]
    );

    if (!isVisible) return null;

    const title = localizeWithFallback('earnings.title', 'Earnings');
    const claimLabel = localizeWithFallback('earnings.claim.button', 'Claim');
    const canClaimAll = anyClaimable && !pending.size;

    if (!themed && !touch)
    {
        const rowCount = visibleCategories.length;

        return (
            <VoltCardView
                aria-label={title}
                className="volt-vault-air"
                frameStyle={3}
                isResizable={false}
                role="dialog"
                style={{ '--vault-width': WINDOW_WIDTH + 'px', '--vault-height': windowHeight(rowCount) + 'px' } as CSSProperties}
                uniqueKey="vault"
            >
                <VoltCardHeaderView headerText="" onCloseClick={() => changeVisibility(false)}>
                    <NativeText background={0x377998} className="volt-vault-air__title" overrides={{ color: 0xffffff }} text={title} textStyle="u_frame_title" />
                </VoltCardHeaderView>
                <div className="volt-vault-air-content">
                    {visibleCategories.map((category, index) =>
                    {
                        const list = rewardsByCategory.get(category.id) ?? [];
                        const canClaim = isClaimable(list) && !pending.has(category.id) && !pending.has(CLAIM_ALL);
                        const slots = buildSlots(category, list);

                        return (
                            <div key={category.id} className="volt-vault-air__row" data-category={category.id} style={{ top: index * ROW_PITCH }}>
                                <div className="volt-vault-air__extended" />
                                <div className="volt-vault-air__label">
                                    <CategoryIcon src={category.img} top={category.iconTop} />
                                    <div className="volt-vault-air__label-text">
                                        <NativeText background={0xffffff} text={localizeWithFallback(category.textKey, category.label)} textStyle="u_bold" />
                                    </div>
                                </div>
                                {slots.map((slot, slotIndex) => (
                                    <div key={slot.id} className="volt-vault-air__slot" style={{ left: 179 + (slots.length > 2 ? 8 + slotIndex * 48 : 15 + slotIndex * 70) }}>
                                        <span className="volt-vault-air__slot-icon">{slot.icon}</span>
                                        <div className="volt-vault-air__value" style={{ left: 25 }}>
                                            <NativeText background={0xbec3c1} overrides={{ size: 14, sharpness: 0, thickness: 0 }} text={String(slot.amount)} textStyle="u_bold" />
                                        </div>
                                    </div>
                                ))}
                                <VaultButton disabled={!canClaim} kind="claim" label={claimLabel} style={{ left: 339, top: 4, width: 60, height: 28 }} onClick={() => claim(category.id)} />
                            </div>
                        );
                    })}
                    <VaultButton
                        disabled={!canClaimAll}
                        kind="claim-all"
                        label={localizeWithFallback('earning.claim_all', 'Claim All')}
                        style={{ left: 154, top: rowCount * ROW_PITCH + 8, width: 73, height: 30 }}
                        onClick={() => claim(CLAIM_ALL)}
                    />
                </div>
            </VoltCardView>
        );
    }

    return (
        <VoltCardView
            aria-label={title}
            className={themed ? 'volt-vault' : 'volt-vault is-air'}
            frameStyle={3}
            isResizable={false}
            role="dialog"
            uniqueKey="vault"
        >
            <VoltCardHeaderView headerText={title} onCloseClick={() => changeVisibility(false)} />
            <div className="volt-vault-content">
                {visibleCategories.map((category) => {
                    const list = rewardsByCategory.get(category.id) ?? [];
                    const canClaim = isClaimable(list) && !pending.has(category.id) && !pending.has(CLAIM_ALL);
                    const label = localizeWithFallback(category.textKey, category.label);

                    return (
                        <div key={category.id} className="volt-vault__row" data-category={category.id}>
                            <div className="volt-vault__label">
                                <img alt="" draggable={false} src={category.img} />
                                {label}
                            </div>
                            <div className="volt-vault__rewards">
                                {buildSlots(category, list).map((slot) => (
                                    <span key={slot.id} className="volt-vault__slot">
                                        {slot.icon}
                                        <span>{slot.amount}</span>
                                    </span>
                                ))}
                            </div>
                            <button
                                aria-label={`${claimLabel} ${label}`}
                                className="volt-native-button"
                                data-volt-part="button"
                                disabled={!canClaim}
                                type="button"
                                onClick={() => claim(category.id)}
                            >
                                {claimLabel}
                            </button>
                        </div>
                    );
                })}
            </div>
            <button
                className={themed && canClaimAll ? 'habbo-btn-primary' : 'volt-native-button is-thick'}
                data-volt-part="button"
                disabled={!canClaimAll}
                type="button"
                onClick={() => claim(CLAIM_ALL)}
            >
                {localizeWithFallback('earning.claim_all', 'Claim All')}
            </button>
        </VoltCardView>
    );
};
