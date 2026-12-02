import { useState } from 'react';
import { Button, Column, Flex, LoadingSpinner, ProgressBar, ScrollArea, Tabs, Text, Window } from 'volt-plugin-sdk';
import type { PluginStore, VoltPluginApi } from 'volt-plugin-sdk';
import { claimableTiers, isCurrentSeason, type PassState, type Season, type Tier, tierProgress } from './pass';
import { RewardItem } from './RewardItem';

interface PassWindowProps {
    volt: VoltPluginApi;
    season: PluginStore<Season | null>;
    pass: PluginStore<PassState | null>;
    /** The level whose claim waits for the answer of the server part. */
    claiming: PluginStore<number | null>;
    claim(level: number): void;
}

type TierState = 'claimed' | 'ready' | 'locked';

const TierRow = ({ volt, tier, state, isBusy, claim }: { volt: VoltPluginApi; tier: Tier; state: TierState; isBusy: boolean; claim(level: number): void }) => (
    <div className="battlepass-tier grid grid-cols-[72px_1fr_auto] items-center gap-2 py-1" data-state={state}>
        <Column gap={0}>
            <Text bold>{volt.text('battlepass.tier', { level: tier.level })}</Text>
            <Text small variant="gray">
                {volt.text('battlepass.tier.xp', { xp: tier.xpNeeded })}
            </Text>
        </Column>
        <Column gap={1}>
            {tier.rewards.map((reward, index) => (
                <RewardItem key={index} volt={volt} reward={reward} />
            ))}
        </Column>
        {state === 'ready' && (
            <Button variant="primary" disabled={isBusy} onClick={() => claim(tier.level)}>
                {volt.text('battlepass.claim')}
            </Button>
        )}
        {state === 'claimed' && <Text variant="success">{volt.text('battlepass.claimed')}</Text>}
        {state === 'locked' && <Text variant="gray">{volt.text('battlepass.locked')}</Text>}
    </div>
);

/** The window of the battle pass: the season, the progress and every tier with its rewards. */
export const PassWindow = ({ volt, season: seasonStore, pass, claiming, claim }: PassWindowProps) => {
    const [tab, setTab] = useState<'all' | 'ready'>('all');
    const season = seasonStore.use();
    const state = pass.use();
    const busyLevel = claiming.use();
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

    const ready = claimableTiers(season, state);
    const progress = tierProgress(season, state.xp);
    const tiers = tab === 'ready' ? ready : season.tiers;
    const stateOf = (tier: Tier): TierState => (state.claimed.includes(tier.level) ? 'claimed' : tier.xpNeeded <= state.xp ? 'ready' : 'locked');

    return (
        <Window title={title} width={420}>
            <Column gap={2}>
                <Column gap={0}>
                    <Text bold>{season.name}</Text>
                    <Text small variant="gray">
                        {volt.text('battlepass.ends', { date: new Date(season.endsAt).toLocaleDateString() })}
                    </Text>
                </Column>
                <Flex gap={2} center>
                    <Text bold>{volt.text('battlepass.level', { level: state.level })}</Text>
                    <div className="grow">
                        <ProgressBar
                            value={progress.value}
                            max={progress.max}
                            text={progress.next ? volt.text('battlepass.progress', { xp: state.xp, next: progress.next.xpNeeded }) : volt.text('battlepass.max_level', { xp: state.xp })}
                        />
                    </div>
                </Flex>
                <Tabs
                    tabs={[
                        { id: 'all', label: volt.text('battlepass.tab.all') },
                        { id: 'ready', label: volt.text('battlepass.tab.ready'), count: ready.length }
                    ]}
                    active={tab}
                    onChange={(id) => setTab(id === 'ready' ? 'ready' : 'all')}
                />
                <ScrollArea maxHeight={300}>
                    {tiers.length ? (
                        tiers.map((tier) => <TierRow key={tier.level} volt={volt} tier={tier} state={stateOf(tier)} isBusy={busyLevel !== null} claim={claim} />)
                    ) : (
                        <Text variant="gray">{volt.text('battlepass.nothing_ready')}</Text>
                    )}
                </ScrollArea>
            </Column>
        </Window>
    );
};
