import { FC } from 'react';
import { useGroup } from '../../hooks';
import { useGroupsWindowStore } from '../../state';
import { GroupCreatedView } from './views/GroupCreatedView';
import { GroupCreatorView } from './views/GroupCreatorView';

/** The group creator and the "group created" window. The links, packets and the group windows other parts open run in `GroupsJobs`. */
export const GroupsView: FC<{}> = (props) => {
    const isCreatorVisible = useGroupsWindowStore((state) => state.isCreatorVisible);
    const isCreatedVisible = useGroupsWindowStore((state) => state.isCreatedVisible);
    const {} = useGroup();

    return (
        <>
            {isCreatorVisible && <GroupCreatorView onClose={() => useGroupsWindowStore.getState().setCreatorVisible(false)} />}
            {isCreatedVisible && <GroupCreatedView onClose={() => useGroupsWindowStore.getState().setCreatedVisible(false)} />}
        </>
    );
};
