import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, CurrencyIcon, LoadingSpinner, Text, Window } from 'volt-plugin-sdk';
import type { PluginStore, VoltPluginApi } from 'volt-plugin-sdk';
import { ClockIcon, PadlockIcon, TickIcon, TicketIcon } from './Icons';
import { cardState, isCurrentSeason, lineFill, type PassState, type Price, rewardsOf, type Season, type Tier, tierProgress, timeLeft, type Track } from './pass';
import { RewardItem } from './RewardItem';
import { XpBar } from './XpBar';

interface PassWindowProps {
    volt: VoltPluginApi;
    season: PluginStore<Season | null>;
    pass: PluginStore<PassState | null>;
    busy: PluginStore<string | null>;
    claim(level: number, track: Track): void;
    buyGoldPass(fromLockedCard?: boolean): void;
    buyLevel(): void;
}

/** The size of a tier column. The CSS reads the same numbers. */
const COLUMN = 100;
const GAP = 8;
const MOST_VISIBLE = 7;
/** The frame of the window, its padding, the label column and the screen edge, around the tier columns. */
const AROUND_COLUMNS = 140;

/** How many tier columns fit on the screen, so a phone shows fewer columns instead of a cut window. */
const fitColumns = () => Math.max(2, Math.min(MOST_VISIBLE, Math.floor((window.innerWidth - AROUND_COLUMNS + GAP) / (COLUMN + GAP))));

const useVisibleColumns = () => {
    const [visible, setVisible] = useState(fitColumns);

    useEffect(() => {
        const onResize = () => setVisible(fitColumns());

        window.addEventListener('resize', onResize);

        return () => window.removeEventListener('resize', onResize);
    }, []);

    return visible;
};
const MOST_REWARDS_IN_A_CARD = 3;

const PriceTag = ({ price }: { price: Price }) => (
    <div className="battlepass-price">
        <CurrencyIcon type={price.currency} />
        <div>{price.amount.toLocaleString()}</div>
    </div>
);

const EndsIn = ({ volt, endsAt }: { volt: VoltPluginApi; endsAt: string }) => {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = volt.timers.every(30_000, () => setNow(Date.now()));

        return () => timer.cancel();
    }, [volt]);

    const left = timeLeft(endsAt, now);
    const text = left.isOver
        ? volt.text('battlepass.season_over')
        : volt.text('battlepass.ends_in', { time: volt.text(left.days > 0 ? 'battlepass.time.days' : 'battlepass.time.hours', { days: left.days, hours: left.hours }) });

    return (
        <div className="battlepass-season__ends">
            <ClockIcon />
            <div>{text}</div>
        </div>
    );
};

const Header = ({ volt, season, state, isBusy, buyGoldPass, buyLevel }: { volt: VoltPluginApi; season: Season; state: PassState; isBusy: boolean } & Pick<PassWindowProps, 'buyGoldPass' | 'buyLevel'>) => {
    const progress = tierProgress(season, state.xp);

    return (
        <div className="battlepass-header">
            <div className="battlepass-season">
                <div className="battlepass-season__name">{season.name}</div>
                <EndsIn volt={volt} endsAt={season.endsAt} />
            </div>
            <div className="battlepass-level">
                <div className="battlepass-level__badge" title={volt.text('battlepass.tier', { level: state.level })}>
                    {state.level}
                </div>
                <div className="battlepass-level__bar">
                    <div className="battlepass-level__caption">
                        <div>{progress.next ? volt.text('battlepass.next_tier', { level: progress.next.level }) : volt.text('battlepass.last_tier')}</div>
                        <div className="battlepass-level__xp">
                            {progress.next ? volt.text('battlepass.progress', { xp: progress.value, next: progress.max }) : volt.text('battlepass.max_level', { xp: state.xp })}
                        </div>
                    </div>
                    <XpBar value={progress.value} max={progress.max} />
                </div>
            </div>
            {season.level.amount > 0 && progress.next && (
                <div className="battlepass-action">
                    <Button variant="secondary" disabled={isBusy} onClick={buyLevel}>
                        {volt.text('battlepass.level_up')}
                    </Button>
                    <PriceTag price={season.level} />
                </div>
            )}
            <div className="battlepass-gold" data-active={state.goldPass || undefined}>
                <TicketIcon size={30} />
                {state.goldPass ? (
                    <div className="battlepass-gold__active">{volt.text('battlepass.gold.active')}</div>
                ) : season.goldPass.amount > 0 ? (
                    <>
                        <Button variant="primary" disabled={isBusy} onClick={() => buyGoldPass()}>
                            {volt.text('battlepass.gold.get')}
                        </Button>
                        <PriceTag price={season.goldPass} />
                    </>
                ) : (
                    <div className="battlepass-gold__none">{volt.text('battlepass.gold.none')}</div>
                )}
            </div>
        </div>
    );
};

const FOOTERS = { later: null, ready: 'battlepass.claim', claimed: 'battlepass.claimed', locked: 'battlepass.locked' } as const;

const Card = ({ volt, tier, track, state, waiting, claim, buyGoldPass }: { volt: VoltPluginApi; tier: Tier; track: Track; state: PassState; waiting: string | null } & Pick<PassWindowProps, 'claim' | 'buyGoldPass'>) => {
    const cardOf = cardState(tier, track, state);

    if (cardOf === 'empty') return <div className="battlepass-card" data-track={track} data-state="empty" />;

    const rewards = rewardsOf(tier, track);
    const shown = rewards.slice(0, MOST_REWARDS_IN_A_CARD);
    const isWaiting = waiting === `${track}:${tier.level}`;
    const click = cardOf === 'ready' ? () => claim(tier.level, track) : cardOf === 'locked' ? () => buyGoldPass(true) : undefined;
    const footer = FOOTERS[cardOf];

    return (
        <button
            type="button"
            className="battlepass-card"
            data-track={track}
            data-state={cardOf}
            data-reached={tier.xpNeeded <= state.xp || undefined}
            data-waiting={isWaiting || undefined}
            disabled={!click || (waiting !== null && cardOf === 'ready')}
            onClick={click}
        >
            <div className="battlepass-card__rewards" data-count={shown.length}>
                {shown.map((reward, index) => (
                    <RewardItem key={index} volt={volt} reward={reward} small={shown.length > 1} />
                ))}
            </div>
            <div className="battlepass-card__footer">
                {cardOf === 'claimed' && <TickIcon />}
                {cardOf === 'locked' && <PadlockIcon />}
                {footer ? <div>{volt.text(footer)}</div> : <div>{volt.text('battlepass.tier.xp', { xp: tier.xpNeeded.toLocaleString() })}</div>}
            </div>
        </button>
    );
};

const Arrow = ({ side, onClick }: { side: 'left' | 'right'; onClick(): void }) => (
    <button type="button" className="battlepass-arrow" data-side={side} onClick={onClick} aria-label={side}>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d={side === 'left' ? 'M6.5 1.5L3 5l3.5 3.5' : 'M3.5 1.5L7 5 3.5 8.5'} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>
);

const Tracks = ({ volt, season, state, waiting, claim, buyGoldPass }: { volt: VoltPluginApi; season: Season; state: PassState; waiting: string | null } & Pick<PassWindowProps, 'claim' | 'buyGoldPass'>) => {
    const scroller = useRef<HTMLDivElement>(null);
    const visibleColumns = useVisibleColumns();
    const [column, setColumn] = useState(COLUMN);
    const [ends, setEnds] = useState({ left: false, right: false });
    const fill = lineFill(season, state.xp, column, GAP);

    const showArrows = () => {
        const element = scroller.current;

        if (element) setEnds({ left: element.scrollLeft > 1, right: element.scrollLeft + element.clientWidth < element.scrollWidth - 1 });
    };

    const page = (direction: number) => scroller.current?.scrollBy({ left: direction * (scroller.current.clientWidth - column), behavior: 'smooth' });

    // Opens at the tier the player works on now. A reward that waits to be claimed is in view too, when both fit.
    const [firstColumn] = useState(() => {
        const current = Math.min(state.level, season.tiers.length - 1);
        const firstReady = season.tiers.findIndex((tier) => cardState(tier, 'Free', state) === 'ready' || cardState(tier, 'Gold', state) === 'ready');
        const half = Math.floor(visibleColumns / 2);

        return Math.max(0, firstReady === -1 ? current - half : Math.max(Math.min(firstReady, current - half), current - visibleColumns + 1));
    });

    useLayoutEffect(() => {
        if (scroller.current) scroller.current.scrollLeft = firstColumn * (column + GAP);
        showArrows();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [column]);

    // A window that is wider than its columns, as on a phone, makes the columns wider, so they fill it.
    useLayoutEffect(() => {
        const element = scroller.current;

        if (!element) return;

        const measure = () => {
            const room = element.clientWidth - 8 - GAP * (visibleColumns - 1);

            setColumn(Math.max(COLUMN, Math.floor(room / visibleColumns)));
            showArrows();
        };
        const observer = new ResizeObserver(measure);

        measure();
        observer.observe(element);

        return () => observer.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visibleColumns]);

    // A mouse wheel moves the tiers sideways.
    useEffect(() => {
        const element = scroller.current;

        if (!element) return;

        const onWheel = (event: WheelEvent) => {
            if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

            event.preventDefault();
            element.scrollLeft += event.deltaY;
        };

        element.addEventListener('wheel', onWheel, { passive: false });

        return () => element.removeEventListener('wheel', onWheel);
    }, []);

    return (
        <div className="battlepass-tracks" style={{ '--bp-visible': visibleColumns, '--bp-column': `${column}px` } as CSSProperties}>
            <div className="battlepass-labels">
                <div className="battlepass-label" data-track="Gold">
                    <TicketIcon />
                    <div>{volt.text('battlepass.track.gold')}</div>
                </div>
                <div className="battlepass-labels__gap" />
                <div className="battlepass-label" data-track="Free">
                    <TicketIcon />
                    <div>{volt.text('battlepass.track.free')}</div>
                </div>
            </div>
            <div className="battlepass-scroller" ref={scroller} onScroll={showArrows}>
                <div className="battlepass-grid" style={{ '--battlepass-tiers': season.tiers.length } as CSSProperties}>
                    {season.tiers.map((tier) => (
                        <Card key={`gold-${tier.level}`} volt={volt} tier={tier} track="Gold" state={state} waiting={waiting} claim={claim} buyGoldPass={buyGoldPass} />
                    ))}
                    <div className="battlepass-line">
                        <div className="battlepass-line__fill" style={{ width: fill }} />
                    </div>
                    {season.tiers.map((tier, index) => (
                        <div key={`point-${tier.level}`} className="battlepass-point" style={{ gridColumn: index + 1 }} data-reached={tier.xpNeeded <= state.xp || undefined}>
                            <div>{tier.level}</div>
                        </div>
                    ))}
                    {season.tiers.map((tier) => (
                        <Card key={`free-${tier.level}`} volt={volt} tier={tier} track="Free" state={state} waiting={waiting} claim={claim} buyGoldPass={buyGoldPass} />
                    ))}
                </div>
            </div>
            {ends.left && <Arrow side="left" onClick={() => page(-1)} />}
            {ends.right && <Arrow side="right" onClick={() => page(1)} />}
        </div>
    );
};

/** The window of the battle pass: the season and the progress on top, then the gold and the free track over one tier line. */
export const PassWindow = ({ volt, season: seasonStore, pass, busy, claim, buyGoldPass, buyLevel }: PassWindowProps) => {
    const season = seasonStore.use();
    const state = pass.use();
    const waiting = busy.use();
    const title = volt.text('battlepass.title');

    if (!season || !state)
        return (
            <Window title={title} width={420}>
                <LoadingSpinner />
            </Window>
        );

    if (!isCurrentSeason(season, state))
        return (
            <Window title={title} width={420}>
                <Text>{volt.text('battlepass.no_season')}</Text>
            </Window>
        );

    return (
        <Window title={title}>
            <div className="battlepass">
                <Header volt={volt} season={season} state={state} isBusy={waiting !== null} buyGoldPass={buyGoldPass} buyLevel={buyLevel} />
                <Tracks volt={volt} season={season} state={state} waiting={waiting} claim={claim} buyGoldPass={buyGoldPass} />
            </div>
        </Window>
    );
};
