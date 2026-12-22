import { FC, useEffect, useMemo, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../api';
import { useWired } from '../../../../hooks';
import { WiredAdvancedSourceRows } from '../WiredAdvancedSourceRows';
import { WiredDropdown, WiredDropdownOption } from '../WiredDropdown';
import { WiredCheckboxGroup, WiredCheckboxOption } from '../WiredOptions';
import { WiredSection } from '../WiredSection';
import { WiredActionBaseView } from './WiredActionBaseView';

const USER_SOURCES = <WiredAdvancedSourceRows rows={[{ kind: 'users', slot: 0 }]} />;

/** The groups the editing user owns, from the editor's owned groups context. Id 0 stands for no group; a saved group that is not in the list becomes 0. */
const useOwnedGroupOptions = () => {
    const { trigger = null } = useWired();
    const [groupId, setGroupId] = useState(0);

    const { options, savedGroupId } = useMemo(() => {
        const context = trigger?.contexts?.find((entry) => entry.type === 9);
        const options: WiredDropdownOption[] = context?.groups.map((group) => ({ id: group.groupId, label: group.name })) ?? [];
        const isListed = options.some((option) => option.id === trigger.intData[0]);

        if (!options.length) options.push({ id: 0, label: LocalizeText('wiredfurni.params.group.none') });
        else if (!isListed) options.unshift({ id: 0, label: LocalizeText('wiredfurni.params.group.select') });

        return { options, savedGroupId: isListed ? trigger.intData[0] : 0 };
    }, [trigger]);

    useEffect(() => setGroupId(savedGroupId), [trigger, savedGroupId]);

    return { options, groupId, setGroupId };
};

const OwnedGroupSection: FC<{ options: WiredDropdownOption[]; groupId: number; onChange: (groupId: number) => void }> = ({ options, groupId, onChange }) => (
    <WiredSection title={LocalizeText('wiredfurni.params.group.owned')}>
        <WiredDropdown caption={LocalizeText('wiredfurni.params.group.select')} options={options} value={groupId} onChange={onChange} />
    </WiredSection>
);

/** `wf_act_invite_group`: ints [groupId]. */
export const WiredActionInviteToGroupView: FC<{}> = () => {
    const { setIntParams = null } = useWired();
    const { options, groupId, setGroupId } = useOwnedGroupOptions();

    return (
        <WiredActionBaseView hasSpecialInput={true} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE} save={() => setIntParams([groupId])} footer={USER_SOURCES}>
            <OwnedGroupSection groupId={groupId} options={options} onChange={setGroupId} />
        </WiredActionBaseView>
    );
};

/** `wf_act_remove_group`: ints [groupId, cancelInvitation]. */
export const WiredActionRemoveFromGroupView: FC<{}> = () => {
    const { trigger = null, setIntParams = null } = useWired();
    const { options, groupId, setGroupId } = useOwnedGroupOptions();
    const [cancelInvitation, setCancelInvitation] = useState(false);

    useEffect(() => {
        if (trigger) setCancelInvitation(trigger.intData[1] === 1);
    }, [trigger]);

    return (
        <WiredActionBaseView hasSpecialInput={true} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE}
            save={() => setIntParams([groupId, cancelInvitation ? 1 : 0])} footer={USER_SOURCES}>
            <OwnedGroupSection groupId={groupId} options={options} onChange={setGroupId} />
            <WiredSection splitter={false}>
                <WiredCheckboxGroup>
                    <WiredCheckboxOption checked={cancelInvitation} label={LocalizeText('wiredfurni.params.group.cancel_invitation')} onChange={setCancelInvitation} />
                </WiredCheckboxGroup>
            </WiredSection>
        </WiredActionBaseView>
    );
};
