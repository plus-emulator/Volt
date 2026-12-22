import { GroupSavePreferencesComposer } from '@volt/renderer';
import { Dispatch, FC, SetStateAction, useCallback, useEffect, useState } from 'react';
import { IGroupData, LocalizeText, SendMessageComposer } from '../../../../api';
import groupTypeIcon0 from '../../../../assets/images/groups/native/grouptype_icon_0.png';
import groupTypeIcon1 from '../../../../assets/images/groups/native/grouptype_icon_1.png';
import groupTypeIcon2 from '../../../../assets/images/groups/native/grouptype_icon_2.png';
import { GroupBox, GroupText } from '../GroupNativeLayout';
import { GroupRichText } from '../GroupRichText';

const STATES: string[] = ['regular', 'exclusive', 'private'];
const PRIVATE_STATE = 2;
const TYPE_ICONS: string[] = [groupTypeIcon0, groupTypeIcon1, groupTypeIcon2];

interface GroupTabSettingsViewProps {
    groupData: IGroupData;
    setGroupData: Dispatch<SetStateAction<IGroupData>>;
    setCloseAction: Dispatch<SetStateAction<{ action: () => boolean }>>;
}

// step_cont_5 sits at client y=111.
const STEP_Y = 111;

const Check: FC<{ checked: boolean; kind: 'radio' | 'checkbox'; x: number; y: number; onSelect: () => void }> = ({ checked, kind, x, y, onSelect }) => (
    <button aria-checked={checked} className={`volt-group-native__check is-${kind}${checked ? ' is-checked' : ''}`} role={kind} style={{ left: x, top: y }} type="button" onClick={onSelect} />
);

export const GroupTabSettingsView: FC<GroupTabSettingsViewProps> = (props) => {
    const { groupData = null, setGroupData = null, setCloseAction = null } = props;
    const [groupState, setGroupState] = useState<number>(groupData.groupState);
    const [groupDecorate, setGroupDecorate] = useState<boolean>(groupData.groupCanMembersDecorate);
    const [allowsInvitations, setAllowsInvitations] = useState<boolean>(groupData.groupAllowsPrivateInvitations);
    const isPrivate = groupState === PRIVATE_STATE;

    const saveSettings = useCallback(() => {
        if (!groupData) return false;

        SendMessageComposer(new GroupSavePreferencesComposer(groupData.groupId, groupState, groupDecorate ? 0 : 1, allowsInvitations));
        setGroupData(prevValue => ({ ...prevValue, groupState, groupCanMembersDecorate: groupDecorate, groupAllowsPrivateInvitations: allowsInvitations }));

        return true;
    }, [groupData, groupState, groupDecorate, allowsInvitations, setGroupData]);

    useEffect(() => {
        setGroupState(groupData.groupState);
        setGroupDecorate(groupData.groupCanMembersDecorate);
        setAllowsInvitations(groupData.groupAllowsPrivateInvitations);
    }, [groupData.groupId, groupData.groupState, groupData.groupCanMembersDecorate, groupData.groupAllowsPrivateInvitations]);

    useEffect(() => {
        setCloseAction({ action: saveSettings });

        return () => setCloseAction(null);
    }, [setCloseAction, saveSettings]);

    return (
        <div className="volt-group-native__step-body" style={{ top: STEP_Y }}>
            <GroupText align="center" text={LocalizeText('group.edit.settings.type.caption')} textStyle="u_headline_small" width={170} x={16} y={6} />
            <GroupBox height={199} kind="white" width={170} x={16} y={29}>
                <GroupBox height={191} kind="tan" width={162} x={4} y={4}>
                    {STATES.map((state, index) => (
                        <div key={state}>
                            <Check checked={groupState === index} kind="radio" x={5} y={7 + index * 60} onSelect={() => setGroupState(index)} />
                            <GroupText text={LocalizeText(`group.edit.settings.type.${state}.label`)} textStyle="u_bold" x={25} y={5 + index * 60} />
                            <img alt="" className="volt-group-native__type-icon" draggable={false} src={TYPE_ICONS[index]} style={{ left: 5, top: 27 + index * 60 }} />
                            <GroupRichText html={LocalizeText(`group.edit.settings.type.${state}.help`)} width={132} x={25} y={20 + index * 60} />
                        </div>
                    ))}
                </GroupBox>
            </GroupBox>
            {/* The checkbox keeps its value, and is saved, also while the group is not private. */}
            <fieldset className="volt-group-native__invitations" disabled={!isPrivate}>
                <GroupText align="center" text={LocalizeText('group.edit.settings.invitations.caption')} textStyle="u_headline_small" width={170} x={0} y={0} />
                <GroupBox height={66} kind="white" width={170} x={0} y={23}>
                    <GroupBox height={58} kind={isPrivate ? 'tan' : 'muted'} width={162} x={4} y={4}>
                        <Check checked={allowsInvitations} kind="checkbox" x={5} y={5} onSelect={() => setAllowsInvitations((value) => !value)} />
                        <GroupText background={isPrivate ? undefined : 0xd6d7ce} text={LocalizeText('group.edit.settings.invitations.allow_private')} width={132} wrap x={25} y={5} />
                    </GroupBox>
                </GroupBox>
            </fieldset>
            <GroupText align="center" text={LocalizeText('group.edit.settings.rights.caption')} textStyle="u_headline_small" width={170} x={207} y={6} />
            <GroupBox height={144} kind="white" width={170} x={207} y={29}>
                <GroupBox height={135} kind="tan" width={162} x={4} y={4}>
                    <Check checked={groupDecorate} kind="checkbox" x={5} y={5} onSelect={() => setGroupDecorate((value) => !value)} />
                    <GroupText text={LocalizeText('group.edit.settings.rights.members.label')} textStyle="u_bold" x={25} y={5} />
                    <GroupRichText html={LocalizeText('group.edit.settings.rights.members.help')} width={152} x={5} y={25} />
                </GroupBox>
            </GroupBox>
        </div>
    );
};
