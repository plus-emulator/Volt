import { FC } from 'react';
import { GroupRoomInformationJobs } from '../groups/views/GroupRoomInformationJobs';
import { NewFeatureJobs } from '../new-feature/NewFeatureJobs';

/** Work the right side does for others: the new-feature bars and the group of the room. It runs also when a theme replaces the right side. */
export const RightSideJobs: FC<{}> = () => (
    <>
        <NewFeatureJobs />
        <GroupRoomInformationJobs />
    </>
);
