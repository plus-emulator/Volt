import {
    ClaimProductMessageComposer,
    ClaimProductResultMessageEvent,
    ClaimProductResultMessageParser,
    GetSecondsUntilMessageComposer,
    HasClaimedProductMessageComposer,
    HasClaimedProductResponseMessageEvent,
    RewardTrackData,
    SecondsUntilMessageEvent
} from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import { GetOptionalConfigurationValue, SendMessageComposer } from '../../api';
import { useMessageEvent, useRewardTracks, useRoom } from '../../hooks';
import { resetStores } from '../../state/resetStores';
import { NewFeatureClaimView } from './NewFeatureClaimView';
import { disposeNewFeatureBar, getNewFeatureString, openNewFeatureLink, showNewFeatureBars, updateNewFeatureBar, useNewFeatureStore } from './newFeatureStore';

// NewFeatureNotification.as:46-48 (AIR WIN63-202610151745-318700621, com/sulake/habbo/notifications/singular).
const AUTO_OPEN_DELAY_MS = 5000;

// SingularNotificationController.as (AIR WIN63-202610151745-318700621, com/sulake/habbo/notifications/singular):
// :97 looks at notifications.new_feature.active 2 s after the client starts, :311-331 gives a key whose condition cannot be read yet
// 3 more tries, 2 s apart. That start delay passes during AIR's loading screen, so a key waits at most 8 s in all.
const CONDITION_WAIT_MS = 2000 + 3 * 2000;

const readActiveKeys = (): string[] =>
{
    const value = GetOptionalConfigurationValue<unknown>('notifications.new_feature.active', '');
    const keys = Array.isArray(value) ? value.map(String) : String(value ?? '').split(',');

    return keys.map((key) => key.trim()).filter((key, index, list) => key.length && list.indexOf(key) === index);
};

// getNewFeatureConditionState (:333-354): 1 show, 0 never, -1 not known yet.
const getConditionState = (key: string, tracks: RewardTrackData[]): number =>
{
    const condition = String(GetOptionalConfigurationValue<unknown>(`notifications.new_feature.condition.${ key }`, '') ?? '');
    const parts = condition.split(':');

    if (!condition.length || parts.length < 2) return 1;

    if (parts[0] === 'reward_track_incomplete')
    {
        const track = tracks.find((entry) => entry.id === parts[1]);

        if (!track) return -1;

        return track.complete ? 0 : 1;
    }

    return 1;
};

/**
 * One new-feature bar (NewFeatureNotification.as). The bar waits for SecondsUntil on its expiry before it is shown and goes away when the
 * expiry has passed (:115-162). With auto_open_condition not_claimed:<claim id> it asks HasClaimedProduct and opens its link after 5 s in the
 * hotel view while the product is unclaimed (:222-292).
 */
const NewFeatureBarJobs: FC<{ featureKey: string }> = ({ featureKey }) =>
{
    const [expiry] = useState(() => getNewFeatureString(`notifications.new_feature.expiry.${ featureKey }`));
    const isReady = useNewFeatureStore((state) => state.bars[featureKey]?.isReady ?? false);
    const autoOpenClaimId = useNewFeatureStore((state) => state.bars[featureKey]?.autoOpenClaimId ?? null);
    const isAutoOpenPending = useNewFeatureStore((state) => state.bars[featureKey]?.isAutoOpenPending ?? false);
    const claimId = useNewFeatureStore((state) => state.bars[featureKey]?.claimId ?? null);
    const claimDialogOpens = useNewFeatureStore((state) => state.bars[featureKey]?.claimDialogOpens ?? 0);
    const [expiresAt, setExpiresAt] = useState<number>(null);
    const { roomSession = null } = useRoom();

    useEffect(() =>
    {
        if (expiry) SendMessageComposer(new GetSecondsUntilMessageComposer(expiry));
    }, [expiry]);

    // :139-162
    useMessageEvent<SecondsUntilMessageEvent>(SecondsUntilMessageEvent, (event) =>
    {
        const parser = event.getParser();

        if (isReady || !expiry || parser.timeStr !== expiry) return;

        if (parser.secondsUntil <= 0)
        {
            disposeNewFeatureBar(featureKey);

            return;
        }

        if (claimId) setExpiresAt(Date.now() + parser.secondsUntil * 1000);

        updateNewFeatureBar(featureKey, { isReady: true });
    });

    // A claim card goes away at its expiry. setTimeout holds at most 2^31 - 1 ms.
    useEffect(() =>
    {
        if (expiresAt === null) return;

        let timeout: ReturnType<typeof setTimeout>;

        const wait = () =>
        {
            const left = expiresAt - Date.now();

            if (left <= 0) disposeNewFeatureBar(featureKey);
            else timeout = setTimeout(wait, Math.min(left, 0x7fffffff));
        };

        wait();

        return () => clearTimeout(timeout);
    }, [expiresAt, featureKey]);

    // :222-244
    useEffect(() =>
    {
        if (!isReady) return;

        if (claimId)
        {
            SendMessageComposer(new HasClaimedProductMessageComposer(claimId));

            return;
        }

        const parts = getNewFeatureString(`notifications.new_feature.auto_open_condition.${ featureKey }`).split(':');

        if (parts.length !== 2 || parts[0] !== 'not_claimed' || !parts[1].length) return;

        updateNewFeatureBar(featureKey, { autoOpenClaimId: parts[1] });
        SendMessageComposer(new HasClaimedProductMessageComposer(parts[1]));
    }, [claimId, featureKey, isReady]);

    // :246-269
    useMessageEvent<HasClaimedProductResponseMessageEvent>(HasClaimedProductResponseMessageEvent, (event) =>
    {
        const parser = event.getParser();

        if (claimId)
        {
            if (parser.claimId !== claimId || useNewFeatureStore.getState().bars[featureKey]?.isClaimChecked) return;

            if (parser.hasClaimed)
            {
                disposeNewFeatureBar(featureKey);

                return;
            }

            updateNewFeatureBar(featureKey, { isClaimChecked: true });

            if (getNewFeatureString(`notifications.new_feature.auto_open_condition.${ featureKey }`) === `not_claimed:${ claimId }`) openNewFeatureLink(featureKey);

            return;
        }

        if (!autoOpenClaimId || parser.claimId !== autoOpenClaimId) return;

        if (parser.hasClaimed) updateNewFeatureBar(featureKey, { autoOpenClaimId: null, isAutoOpenPending: false });
        else updateNewFeatureBar(featureKey, { isAutoOpenPending: true });
    });

    useMessageEvent<ClaimProductResultMessageEvent>(ClaimProductResultMessageEvent, (event) =>
    {
        const parser = event.getParser();

        if (claimId)
        {
            if (parser.claimId !== claimId) return;

            if (parser.result === ClaimProductResultMessageParser.RESULT_FAILED) updateNewFeatureBar(featureKey, { isClaiming: false });
            else disposeNewFeatureBar(featureKey);

            return;
        }

        if (autoOpenClaimId && parser.claimId === autoOpenClaimId && (parser.result === 0 || parser.result === 1)) updateNewFeatureBar(featureKey, { autoOpenClaimId: null, isAutoOpenPending: false });
    });

    // :271-292: the timer only runs in the hotel view and starts over when the user comes back to it.
    useEffect(() =>
    {
        if (!isAutoOpenPending || roomSession) return;

        const timeout = setTimeout(() => openNewFeatureLink(featureKey), AUTO_OPEN_DELAY_MS);

        return () => clearTimeout(timeout);
    }, [isAutoOpenPending, roomSession, featureKey]);

    if (!claimId || !claimDialogOpens) return null;

    return (
        <NewFeatureClaimView
            activation={claimDialogOpens}
            claimId={claimId}
            onCancel={() => updateNewFeatureBar(featureKey, { claimDialogOpens: 0 })}
            onClaim={() =>
            {
                updateNewFeatureBar(featureKey, { claimDialogOpens: 0, isClaiming: true });
                SendMessageComposer(new ClaimProductMessageComposer(claimId));
            }}
        />
    );
};

/**
 * The new-feature bars of notifications.new_feature.active, in that order. They are there when the hotel shows, like in AIR. A key
 * waiting for its reward track is shown as soon as the track arrives, for up to 8 s. The bars ask the server and open their links also
 * when a theme replaces the right side.
 */
export const NewFeatureJobs: FC<{}> = () =>
{
    const [pendingKeys, setPendingKeys] = useState<string[]>(null);
    const shownKeys = useNewFeatureStore((state) => state.shownKeys);
    const { tracks = [] } = useRewardTracks();

    useEffect(() =>
    {
        setPendingKeys(readActiveKeys());

        const timeout = setTimeout(() => setPendingKeys([]), CONDITION_WAIT_MS);

        return () => clearTimeout(timeout);
    }, []);

    useEffect(() =>
    {
        if (!pendingKeys?.length) return;

        const ready = pendingKeys.filter((key) => getConditionState(key, tracks) === 1);
        const waiting = pendingKeys.filter((key) => getConditionState(key, tracks) === -1);

        if (ready.length) showNewFeatureBars(ready);
        if (waiting.length !== pendingKeys.length) setPendingKeys(waiting);
    }, [pendingKeys, tracks]);

    useEffect(() => () => resetStores(useNewFeatureStore), []);

    return shownKeys.map((key) => <NewFeatureBarJobs key={key} featureKey={key} />);
};
