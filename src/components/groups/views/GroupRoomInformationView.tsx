import { GetSessionDataManager, GroupRemoveMemberComposer } from '@volt/renderer';
import { FC } from 'react';
import { GetGroupInformation, GetGroupManager, GroupMembershipType, GroupType, LocalizeText, SendMessageComposer, TryJoinGroup } from '../../../api';
import groupBaseIcon from '../../../assets/images/groups/swf/group_base_icon.png';
import { Button, Flex, LayoutBadgeImageView, Text } from '../../../common';
import { useNotification } from '../../../hooks';
import { useGroupRoomInformationStore } from './groupRoomInformationStore';

export const GroupRoomInformationView: FC<{}> = (props) => {
    const groupInformation = useGroupRoomInformationStore((state) => state.groupInformation);
    const isOpen = useGroupRoomInformationStore((state) => state.isOpen);
    const { showConfirm = null } = useNotification();

    const leaveGroup = () => {
        showConfirm(
            LocalizeText('group.leaveconfirm.desc'),
            () => {
                SendMessageComposer(new GroupRemoveMemberComposer(groupInformation.id, GetSessionDataManager().userId));
            },
            null
        );
    };

    const isRealOwner = groupInformation && groupInformation.ownerName === GetSessionDataManager().userName;

    const getButtonText = () => {
        if (isRealOwner) return 'group.manage';

        if (groupInformation.type === GroupType.PRIVATE) return '';

        if (groupInformation.membershipType === GroupMembershipType.MEMBER) return 'group.leave';

        if (groupInformation.membershipType === GroupMembershipType.NOT_MEMBER && groupInformation.type === GroupType.REGULAR) return 'group.join';

        if (groupInformation.membershipType === GroupMembershipType.REQUEST_PENDING) return 'group.membershippending';

        if (groupInformation.membershipType === GroupMembershipType.NOT_MEMBER && groupInformation.type === GroupType.EXCLUSIVE)
            return 'group.requestmembership';
    };

    const handleButtonClick = () => {
        if (isRealOwner) return GetGroupManager(groupInformation.id);

        if (groupInformation.type === GroupType.PRIVATE && groupInformation.membershipType === GroupMembershipType.NOT_MEMBER) return;

        if (groupInformation.membershipType === GroupMembershipType.MEMBER) {
            leaveGroup();

            return;
        }

        TryJoinGroup(groupInformation.id);
    };

    if (!groupInformation) return null;

    return (
        <div className={`volt-group-room-info pointer-events-auto mt-[6px] overflow-hidden ${isOpen ? 'is-open' : 'is-closed'}`}>
            <div className="volt-group-room-info__contracted" onClick={() => useGroupRoomInformationStore.setState((state) => ({ isOpen: !state.isOpen }))}>
                <img src={groupBaseIcon} alt="" className="volt-group-room-info__base-icon" draggable={false} />
                <Text variant="white" className="volt-group-room-info__title">
                    {LocalizeText('group.homeroominfo.title')}
                </Text>
                <span className="volt-group-room-info__toggle" />
            </div>
            <div className="volt-group-room-info__content">
                <Flex pointer alignItems="center" className="volt-group-room-info__main" onClick={() => GetGroupInformation(groupInformation.id)}>
                    <div className="volt-group-room-info__badge">
                        <LayoutBadgeImageView badgeCode={groupInformation.badge} isGroup={true} />
                    </div>
                    <Text wrap variant="white" className="volt-group-room-info__group-name">
                        {groupInformation.title}
                    </Text>
                </Flex>
                {(groupInformation.type !== GroupType.PRIVATE || isRealOwner) && (
                    <div className="volt-group-room-info__button-wrap">
                        <Button
                            size={null}
                            fullWidth
                            disabled={groupInformation.membershipType === GroupMembershipType.REQUEST_PENDING}
                            className="volt-groups-button volt-group-room-info__button"
                            onClick={handleButtonClick}
                        >
                            {LocalizeText(getButtonText())}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};
