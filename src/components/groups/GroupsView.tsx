import { GroupInformationComposer } from '@volt/renderer';
import { FC } from 'react';
import { SendMessageComposer } from '../../api';
import { useGroup } from '../../hooks';
import { useGroupsWindowStore } from '../../state';
import { GroupCreatedView } from './views/GroupCreatedView';
import { GroupCreatorView } from './views/GroupCreatorView';

/** The group creator and the "group created" window. The links, packets and the group windows other parts open run in `GroupsJobs`. */
export const GroupsView: FC<{}> = (props) => {
    const creatorRequest = useGroupsWindowStore((state) => state.creatorRequest);
    const createdGroupId = useGroupsWindowStore((state) => state.createdGroupId);
    const {} = useGroup();

    const closeCreated = () => {
        useGroupsWindowStore.getState().setCreatedGroupId(0);
        SendMessageComposer(new GroupInformationComposer(createdGroupId, false));
    };

    return (
        <>
            {creatorRequest && <GroupCreatorView request={creatorRequest} onClose={() => useGroupsWindowStore.getState().closeCreator()} />}
            {createdGroupId > 0 && <GroupCreatedView onClose={closeCreated} />}
        </>
    );
};
