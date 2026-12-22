import { FC, useEffect, useMemo, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../api';
import { useUserGroups, useWired } from '../../../../hooks';
import { WiredDropdown } from '../WiredDropdown';
import { WiredRadioGroup } from '../WiredOptions';
import { WiredSection } from '../WiredSection';
import { WiredTriggerBaseView } from './WiredTriggerBaseView';

const GROUP_CURRENT_ROOM = 0;
const GROUP_SELECTED = 1;

const CHANGE_JOIN = 0;
const CHANGE_LEAVE = 1;

/** `wf_trg_group_membership`: ints [change], the text is the group id or empty for the room's own group. */
export const WiredTriggerGroupMembershipView: FC<{}> = () => {
    const { data: groups = [], refresh: refreshGroups } = useUserGroups();
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [groupType, setGroupType] = useState(GROUP_CURRENT_ROOM);
    const [selectedGroupId, setSelectedGroupId] = useState(0);
    const [change, setChange] = useState(CHANGE_JOIN);

    useEffect(() => {
        if (trigger) refreshGroups?.();
    }, [trigger, refreshGroups]);

    useEffect(() => {
        if (!trigger) return;

        setGroupType(trigger.stringData ? GROUP_SELECTED : GROUP_CURRENT_ROOM);
        setChange(trigger.intData[0] === CHANGE_LEAVE ? CHANGE_LEAVE : CHANGE_JOIN);
    }, [trigger]);

    // A new group list selects the saved group again, also over a choice that is not saved yet.
    useEffect(() => {
        if (trigger) setSelectedGroupId(Number(trigger.stringData || 0));
    }, [trigger, groups]);

    const groupOptions = useMemo(() => groups.map((group) => ({ id: group.groupId, label: group.groupName })), [groups]);

    const save = () => {
        setIntParams([change]);
        setStringParam(groupType === GROUP_SELECTED && groupOptions.some((group) => group.id === selectedGroupId) ? String(selectedGroupId) : '');
    };

    return (
        <WiredTriggerBaseView hasSpecialInput={true} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE} save={save}>
            <WiredSection title={LocalizeText('wiredfurni.params.groupselection')}>
                <WiredRadioGroup
                    name="groupMembershipGroup"
                    value={groupType}
                    onChange={setGroupType}
                    options={[
                        { id: GROUP_CURRENT_ROOM, label: LocalizeText('wiredfurni.params.grouptype.0') },
                        {
                            id: GROUP_SELECTED,
                            label: LocalizeText('wiredfurni.params.grouptype.1'),
                            extra: <WiredDropdown caption={LocalizeText('wiredfurni.tooltip.group')} options={groupOptions} value={selectedGroupId} onChange={setSelectedGroupId} />
                        }
                    ]}
                />
            </WiredSection>
            <WiredSection title={LocalizeText('wiredfurni.params.group_membership_change')}>
                <WiredRadioGroup
                    name="groupMembershipChange"
                    value={change}
                    onChange={setChange}
                    options={[
                        { id: CHANGE_JOIN, label: LocalizeText('wiredfurni.params.group_membership_change.join') },
                        { id: CHANGE_LEAVE, label: LocalizeText('wiredfurni.params.group_membership_change.leave') }
                    ]}
                />
            </WiredSection>
        </WiredTriggerBaseView>
    );
};
