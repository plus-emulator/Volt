import {
    AddLinkEventTracker,
    ClaimProductResultMessageEvent,
    HasClaimedProductMessageComposer,
    HasClaimedProductResponseMessageEvent,
    ILinkEventTracker,
    RemoveLinkEventTracker
} from '@volt/renderer';
import { FC, useEffect } from 'react';
import { GetOptionalConfigurationValue, SendMessageComposer } from '../../api';
import { useMessageEvent } from '../../hooks';
import { useCursedDragonAdoptionStore } from '../../state';
import { resetStores } from '../../state/resetStores';

// CursedDragonAdoptionController.as:29-41 (AIR WIN63-202610151745-318700621, com/sulake/habbo/catalog/cursed_dragon_adoption).
export const CLAIM_STATE_UNKNOWN = 0;
export const CLAIM_STATE_FETCHING = 1;
export const CLAIM_STATE_AVAILABLE = 2;
export const CLAIM_STATE_CLAIMING = 3;
export const CLAIM_STATE_CLAIMED = 4;
export const CLAIM_STATE_UNAVAILABLE = 5;

const DEFAULT_CLAIM_ID = 'cursed_dragon_adoption';

const getClaimId = () =>
{
    const claimId = String(GetOptionalConfigurationValue<unknown>('cursed_dragon_adoption.claim_id', '') ?? '');

    return claimId.length ? claimId : DEFAULT_CLAIM_ID;
};

export const getCurrentClaimId = () =>
{
    const store = useCursedDragonAdoptionStore.getState();

    if (!store.claimId) store.setClaimId(getClaimId());

    return useCursedDragonAdoptionStore.getState().claimId;
};

// :111-124
const open = () =>
{
    const store = useCursedDragonAdoptionStore.getState();
    const state = store.claimState;

    if (state !== CLAIM_STATE_FETCHING && state !== CLAIM_STATE_CLAIMING && state !== CLAIM_STATE_CLAIMED)
    {
        store.setClaimState(CLAIM_STATE_FETCHING);
        SendMessageComposer(new HasClaimedProductMessageComposer(getCurrentClaimId()));
    }

    store.setVisible(true);
};

/** Work the cursed dragon adoption does for others: its link and the claim answers. It runs also when a theme replaces the window. */
export const CursedDragonAdoptionJobs: FC<{}> = () =>
{
    useEffect(() =>
    {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) =>
            {
                const parts = url.split('/');

                if (parts.length >= 2 && parts[1] === 'open') open();
            },
            eventUrlPrefix: 'cursed_dragon_adoption/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    // :137-146
    useMessageEvent<HasClaimedProductResponseMessageEvent>(HasClaimedProductResponseMessageEvent, (event) =>
    {
        const parser = event.getParser();
        const store = useCursedDragonAdoptionStore.getState();

        if (parser.claimId !== getCurrentClaimId() || store.claimState !== CLAIM_STATE_FETCHING) return;

        store.setClaimState(parser.hasClaimed ? CLAIM_STATE_CLAIMED : CLAIM_STATE_AVAILABLE);
    });

    // :148-169: 0 claimed and 1 already claimed end as claimed, 2 not found and 3 not active as unavailable, anything else can be tried again.
    useMessageEvent<ClaimProductResultMessageEvent>(ClaimProductResultMessageEvent, (event) =>
    {
        const parser = event.getParser();
        const store = useCursedDragonAdoptionStore.getState();

        if (parser.claimId !== getCurrentClaimId() || store.claimState !== CLAIM_STATE_CLAIMING) return;

        switch (parser.result)
        {
            case 0:
            case 1:
                store.setClaimState(CLAIM_STATE_CLAIMED);
                break;
            case 2:
            case 3:
                store.setClaimState(CLAIM_STATE_UNAVAILABLE);
                break;
            default:
                store.setClaimState(CLAIM_STATE_AVAILABLE);
        }
    });

    useEffect(() => () => resetStores(useCursedDragonAdoptionStore), []);

    return null;
};
