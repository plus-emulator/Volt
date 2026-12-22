import { GroupSaveBadgeComposer } from '@volt/renderer';
import { Dispatch, FC, SetStateAction, useCallback, useEffect, useState } from 'react';
import { GroupBadgePart, IGroupData, LocalizeText, localizeWithFallback, SendMessageComposer } from '../../../../api';
import { LayoutBadgeImageView } from '../../../../common';
import { useGroup } from '../../../../hooks';
import { GroupBadgeCreatorView } from '../GroupBadgeCreatorView';
import { useGroupAlert } from '../GroupNativeAlertView';
import { GroupBox, GroupButton, GroupText } from '../GroupNativeLayout';

interface GroupTabBadgeViewProps {
    /** The parts the Reset button puts back; a new group has no such button. */
    savedParts?: GroupBadgePart[];
    setCloseAction: Dispatch<SetStateAction<{ action: () => boolean }>>;
    groupData: IGroupData;
    setGroupData: Dispatch<SetStateAction<IGroupData>>;
}

// step_cont_2 sits at client y=110.
const STEP_Y = 110;

export const GroupTabBadgeView: FC<GroupTabBadgeViewProps> = (props) => {
    const { groupData = null, setGroupData = null, setCloseAction = null, savedParts = null } = props;
    const [badgeParts, setBadgeParts] = useState<GroupBadgePart[]>(null);
    const [previewParts, setPreviewParts] = useState<GroupBadgePart[]>(null);
    const { groupCustomize = null } = useGroup();
    const showAlert = useGroupAlert();

    const getModifiedBadgeCode = () => GroupBadgePart.getBadgeCode(previewParts ?? badgeParts, groupCustomize);

    const saveBadge = useCallback(() => {
        if (!groupData || !badgeParts || !badgeParts.length) return false;

        // A badge needs its base: without one the server would read the first symbol as the base.
        if (!GroupBadgePart.serialize(badgeParts, groupCustomize)) {
            showAlert({ title: LocalizeText('group.edit.error.title'), message: localizeWithFallback('group.edit.error.no.badge.base', 'Choose a base for the badge.') });

            return false;
        }

        if (groupData.groupId <= 0) {
            setGroupData((prevValue) => {
                const newValue = { ...prevValue };

                newValue.groupBadgeParts = badgeParts;

                return newValue;
            });

            return true;
        }

        const badge = GroupBadgePart.serialize(badgeParts, groupCustomize);

        SendMessageComposer(new GroupSaveBadgeComposer(groupData.groupId, badge));
        setGroupData(prevValue => ({ ...prevValue, groupBadgeParts: badgeParts }));

        return true;
    }, [groupData, badgeParts, groupCustomize, setGroupData, showAlert]);

    useEffect(() => {
        if (groupData.groupBadgeParts && groupData.groupBadgeParts.length) return;

        if (!groupCustomize?.badgeBases?.length || !groupCustomize?.badgePartColors?.length) return;

        // The symbol layers open empty (the "+" buttons) with the first palette colour and position 0; the base starts on the first base so a badge is always valid.
        const color = groupCustomize.badgePartColors[0].id;
        const badgeParts = [
            new GroupBadgePart(GroupBadgePart.BASE, groupCustomize.badgeBases[0].id, color, 0),
            new GroupBadgePart(GroupBadgePart.SYMBOL, 0, color, 0),
            new GroupBadgePart(GroupBadgePart.SYMBOL, 0, color, 0),
            new GroupBadgePart(GroupBadgePart.SYMBOL, 0, color, 0),
            new GroupBadgePart(GroupBadgePart.SYMBOL, 0, color, 0)
        ];

        setGroupData((prevValue) => {
            const groupBadgeParts = badgeParts;

            return { ...prevValue, groupBadgeParts };
        });
    }, [groupData.groupBadgeParts, groupCustomize, setGroupData]);

    useEffect(() => {
        if (groupData.groupId <= 0) {
            setBadgeParts(groupData.groupBadgeParts ? [...groupData.groupBadgeParts] : null);

            return;
        }

        setBadgeParts(groupData.groupBadgeParts);
    }, [groupData.groupId, groupData.groupBadgeParts]);

    useEffect(() => {
        setCloseAction({ action: saveBadge });

        return () => setCloseAction(null);
    }, [setCloseAction, saveBadge]);

    return (
        <div className="volt-group-native__step-body" style={{ top: STEP_Y }}>
            <GroupText text={LocalizeText('group.edit.badge.badge')} textStyle="u_bold" x={25} y={8} />
            <GroupBox height={94} kind="white" width={94} x={17} y={29}>
                <GroupBox height={86} kind="tan" width={86} x={4} y={4} />
                <div className="volt-group-native__badge" style={{ left: 27, top: 27 }}>
                    <LayoutBadgeImageView badgeCode={getModifiedBadgeCode()} isGroup={true} />
                </div>
            </GroupBox>
            {savedParts && (
                <GroupButton
                    height={29}
                    label={LocalizeText('group.edit.reset.badge')}
                    width={94}
                    x={17}
                    y={135}
                    onClick={() => setBadgeParts([...savedParts])}
                />
            )}
            <GroupBadgeCreatorView badgeParts={badgeParts} setBadgeParts={setBadgeParts} setPreviewParts={setPreviewParts} />
        </div>
    );
};
