import { FlatCreatedEvent, GroupBaseRoom, GroupBuyComposer, GroupBuyDataComposer, GroupBuyDataEvent, UserPermissionsEvent } from '@volt/renderer';
import { FC, useEffect, useRef, useState } from 'react';
import { CreateLinkEvent, GroupBadgePart, HasHabboClub, IGroupData, LocalizeText, SendMessageComposer } from '../../../api';
import creditIcon from '../../../assets/images/groups/native/gcreate_icon_credit.png';
import vipIcon from '../../../assets/images/groups/native/icon-vip-square.png';
import { useGroup, useMessageEvent } from '../../../hooks';
import { flatText, GroupBox, GroupButton, GroupText } from './GroupNativeLayout';
import { GroupManagementWindow } from './GroupManagementWindow';
import { GroupTabBadgeView } from './tabs/GroupTabBadgeView';
import { GroupTabColorsView } from './tabs/GroupTabColorsView';
import { GroupTabCreatorConfirmationView } from './tabs/GroupTabCreatorConfirmationView';
import { GroupTabIdentityView } from './tabs/GroupTabIdentityView';

interface GroupCreatorViewProps {
    /** The request that opened the window; a new one starts again. */
    request: object;
    onClose: () => void;
}

export const GroupCreatorView: FC<GroupCreatorViewProps> = (props) => {
    const { request, onClose = null } = props;
    const [currentTab, setCurrentTab] = useState<number>(1);
    const [closeAction, setCloseAction] = useState<{ action: () => boolean }>(null);
    const [groupData, setGroupData] = useState<IGroupData>(null);
    const [availableRooms, setAvailableRooms] = useState<GroupBaseRoom[]>(null);
    const warnedRoomId = useRef(0);
    const [purchaseCost, setPurchaseCost] = useState<number>(0);
    const { groupCustomize = null } = useGroup();
    const [hasClub, setHasClub] = useState(HasHabboClub);

    const onCloseClose = () => {
        setCloseAction(null);
        setGroupData(null);

        if (onClose) onClose();
    };

    const buyGroup = () => {
        // The badge step does not let a badge without a base through; a list that still lacks one is never sent.
        const badge = GroupBadgePart.serialize(groupData.groupBadgeParts, groupCustomize);

        if (!badge) return;

        SendMessageComposer(
            new GroupBuyComposer(
                groupData.groupName,
                groupData.groupDescription,
                groupData.groupHomeroomId,
                groupData.groupColors[0],
                groupData.groupColors[1],
                badge
            )
        );
    };

    const previousStep = () => {
        if (currentTab === 1) {
            onCloseClose();

            return;
        }

        if (closeAction && closeAction.action) {
            if (!closeAction.action()) return;
        }

        setCurrentTab((value) => value - 1);
    };

    const nextStep = () => {
        if (closeAction && closeAction.action) {
            if (!closeAction.action()) return;
        }

        setCurrentTab((value) => (value === 4 ? value : value + 1));
    };

    useMessageEvent<GroupBuyDataEvent>(GroupBuyDataEvent, (event) => {
        const parser = event.getParser();

        const groupBadgeParts = parser.badgeParts.map((part) =>
            new GroupBadgePart(part.isBase ? GroupBadgePart.BASE : GroupBadgePart.SYMBOL, part.key, part.color, part.position)
        );

        setGroupData((previous) => ({ ...previous, groupBadgeParts }));
        setAvailableRooms(parser.availableRooms);
        setPurchaseCost(parser.groupCost);
    });

    // A room made meanwhile comes first in the list, and the user picks again.
    useMessageEvent<FlatCreatedEvent>(FlatCreatedEvent, (event) => {
        const { roomId, roomName } = event.getParser();

        if (!availableRooms) return;

        setAvailableRooms([{ roomId, roomName, hasControllers: false }, ...availableRooms]);
        setGroupData((previous) => ({ ...previous, groupHomeroomId: -1 }));
    });

    useMessageEvent<UserPermissionsEvent>(UserPermissionsEvent, () => setHasClub(HasHabboClub()));

    useEffect(() => {
        setCurrentTab(1);
        setAvailableRooms(null);
        warnedRoomId.current = 0;

        setGroupData({
            groupId: -1,
            groupName: '',
            groupDescription: '',
            groupHomeroomId: -1,
            groupState: 1,
            groupCanMembersDecorate: true,
            groupAllowsPrivateInvitations: false,
            groupColors: [],
            groupBadgeParts: []
        });

        SendMessageComposer(new GroupBuyDataComposer());
    }, [request]);

    if (!groupData || !availableRooms) return null;

    return (
        <GroupManagementWindow
            caption={LocalizeText(`group.create.stepcaption.${currentTab}`)}
            description={LocalizeText(`group.create.stepdesc.${currentTab}`)}
            headerImageStep={currentTab}
            step={currentTab}
            uniqueKey="group-creator"
            activation={request}
            onClose={onCloseClose}
        >
            {currentTab === 1 && (
                <GroupTabIdentityView availableRooms={availableRooms} groupData={groupData} isCreator={true} setCloseAction={setCloseAction} setGroupData={setGroupData} warnedRoomId={warnedRoomId} />
            )}
            {currentTab === 2 && <GroupTabBadgeView groupData={groupData} setCloseAction={setCloseAction} setGroupData={setGroupData} />}
            {currentTab === 3 && <GroupTabColorsView groupData={groupData} setCloseAction={setCloseAction} setGroupData={setGroupData} />}
            {currentTab === 4 && <GroupTabCreatorConfirmationView groupData={groupData} purchaseCost={purchaseCost} setGroupData={setGroupData} />}
            <div className="volt-group-native__footer">
                <GroupText
                    className="is-link"
                    overrides={flatText(12, { underline: true })}
                    text={LocalizeText(currentTab === 1 ? 'generic.cancel' : 'group.create.previousstep')}
                    x={11}
                    y={430}
                    onClick={previousStep}
                />
                {currentTab === 4 && !hasClub && (
                    <GroupBox height={39} kind="red" width={248} x={126} y={364} onClick={() => CreateLinkEvent('habboUI/open/hccenter')}>
                        <img alt="" className="volt-group-native__vip-icon" draggable={false} src={vipIcon} />
                        <GroupText background={0xcc0000} overrides={flatText(12, { bold: true, color: 0xffffff })} text={LocalizeText('group.create.confirm.viprequired')} x={38} y={4} />
                        <GroupText background={0xcc0000} overrides={flatText(12, { color: 0xffffff })} text={LocalizeText('group.create.confirm.getvip')} x={38} y={20} />
                    </GroupBox>
                )}
                {currentTab === 4 && (
                    <GroupBox height={39} kind={hasClub ? 'yellow' : 'gray'} width={248} x={126} y={410}>
                        <img alt="" className="volt-group-native__buy-icon" draggable={false} src={creditIcon} />
                        <GroupText
                            background={hasClub ? 0xffc300 : 0xaaaaaa}
                            height={34}
                            overrides={flatText(13)}
                            text={LocalizeText('group.create.confirm.buyinfo', ['amount'], [purchaseCost.toString()])}
                            width={131}
                            wrap
                            x={37}
                            y={3}
                        />
                        <GroupButton disabled={!hasClub} height={29} labelShift={2} label={LocalizeText('group.create.confirm.buy')} width={72} x={172} y={5} onClick={buyGroup} />
                    </GroupBox>
                )}
                {currentTab < 4 && <GroupButton height={29} label={LocalizeText('group.create.nextstep')} width={120} x={256} y={423} onClick={nextStep} />}
            </div>
        </GroupManagementWindow>
    );
};
