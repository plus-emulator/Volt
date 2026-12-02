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

        for (const key of added) bars[key] = { isReady: !getNewFeatureString(`notifications.new_feature.expiry.${ key }`), isCancelVisible: false, autoOpenClaimId: null, isAutoOpenPending: false };

        return { shownKeys: [...state.shownKeys, ...added], bars };
    });

export const disposeNewFeatureBar = (featureKey: string) =>
    useNewFeatureStore.setState((state) => {
        if (!state.shownKeys.includes(featureKey)) return state;

        const { [featureKey]: _, ...bars } = state.bars;

        return { shownKeys: state.shownKeys.filter((key) => key !== featureKey), bars };
    });

// :412-431
export const openNewFeatureLink = (featureKey: string) =>
{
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
