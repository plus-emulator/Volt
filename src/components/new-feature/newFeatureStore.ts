import { GetLocalizationManager } from '@volt/renderer';
import { CreateLinkEvent, GetOptionalConfigurationValue, OpenUrl } from '../../api';
import { createVoltStore } from '../../state/createVoltStore';

export const getNewFeatureString = (key: string): string =>
{
    const value = GetOptionalConfigurationValue<unknown>(key, '');

    return value === null || value === undefined ? '' : String(value);
};

/** One new-feature bar (NewFeatureNotification.as): shown once its expiry is known, and the claim it may open its link for. */
export interface NewFeatureBarState {
    isReady: boolean;
    isCancelVisible: boolean;
    autoOpenClaimId: string | null;
    isAutoOpenPending: boolean;
    /** Set when the link is claim_product/open/<claim id>: the bar claims this product itself and stays hidden until the server says it is unclaimed. */
    claimId: string | null;
    isClaimChecked: boolean;
    /** Counts the clicks that open the claim dialog; 0 is closed. */
    claimDialogOpens: number;
    isClaiming: boolean;
}

interface NewFeatureState {
    /** The bars that are there, in the order of notifications.new_feature.active. */
    shownKeys: string[];
    bars: Readonly<Record<string, NewFeatureBarState>>;
}

export const useNewFeatureStore = createVoltStore<NewFeatureState>()(() => ({ shownKeys: [], bars: {} }));

export const updateNewFeatureBar = (featureKey: string, change: Partial<NewFeatureBarState>) =>
    useNewFeatureStore.setState((state) => (state.bars[featureKey] ? { bars: { ...state.bars, [featureKey]: { ...state.bars[featureKey], ...change } } } : state));

export const showNewFeatureBars = (featureKeys: string[]) =>
    useNewFeatureStore.setState((state) => {
        const added = featureKeys.filter((key) => !state.shownKeys.includes(key));
        const bars = { ...state.bars };

        for (const key of added)
        {
            const claimId = /^claim_product\/open\/([^/]+)$/.exec(getNewFeatureString(`notifications.new_feature.internal_link.${ key }`))?.[1] ?? null;

            bars[key] = { isReady: !getNewFeatureString(`notifications.new_feature.expiry.${ key }`), isCancelVisible: false, autoOpenClaimId: null, isAutoOpenPending: false, claimId, isClaimChecked: false, claimDialogOpens: 0, isClaiming: false };
        }

        return { shownKeys: [...state.shownKeys, ...added], bars };
    });

export const disposeNewFeatureBar = (featureKey: string) =>
    useNewFeatureStore.setState((state) => {
        if (!state.shownKeys.includes(featureKey)) return state;

        const { [featureKey]: _, ...bars } = state.bars;

        return { shownKeys: state.shownKeys.filter((key) => key !== featureKey), bars };
    });

const openClaimDialog = (featureKey: string, bar: NewFeatureBarState) =>
{
    const texts = [ `claim_product.${ bar.claimId }.title`, `claim_product.${ bar.claimId }.desc`, 'special_items.claim' ];
    const canOpen = !bar.isClaiming && texts.every((key) => GetLocalizationManager().hasValue(key));

    updateNewFeatureBar(featureKey, { isCancelVisible: true, claimDialogOpens: bar.claimDialogOpens + (canOpen ? 1 : 0) });
};

// :412-431
export const openNewFeatureLink = (featureKey: string) =>
{
    const bar = useNewFeatureStore.getState().bars[featureKey];

    if (bar?.claimId)
    {
        openClaimDialog(featureKey, bar);

        return;
    }

    updateNewFeatureBar(featureKey, { autoOpenClaimId: null, isAutoOpenPending: false, isCancelVisible: true });

    const internalLink = getNewFeatureString(`notifications.new_feature.internal_link.${ featureKey }`);

    if (internalLink !== '')
    {
        CreateLinkEvent(internalLink);

        return;
    }

    const externalLink = getNewFeatureString(`notifications.new_feature.external_link.${ featureKey }`);

    if (externalLink !== '') OpenUrl(externalLink);
};
