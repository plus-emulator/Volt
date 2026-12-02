import { FC } from 'react';
import { NewFeatureNotificationView } from './NewFeatureNotificationView';
import { useNewFeatureStore } from './newFeatureStore';

/** The new-feature bars that `NewFeatureJobs` keeps, in the order of notifications.new_feature.active. */
export const NewFeatureNotificationsView: FC<{}> = () =>
{
    const shownKeys = useNewFeatureStore((state) => state.shownKeys);

    if (!shownKeys.length) return null;

    return (
        <>
            {shownKeys.map((key) => (
                <NewFeatureNotificationView key={key} featureKey={key} />
            ))}
        </>
    );
};
