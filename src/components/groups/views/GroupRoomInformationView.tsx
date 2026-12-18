import { FC, useEffect, useState } from 'react';
import { GetGroupInformation, GetGroupManager, GroupMembershipType, GroupType, LocalizeText, TryJoinGroup } from '../../../api';
import groupBaseIcon from '../../../assets/images/groups/swf/group_base_icon.png';
import { Button, Flex, LayoutBadgeImageView, Text } from '../../../common';
import { useGroupRoomInformationStore } from './groupRoomInformationStore';

export const GroupRoomInformationView: FC<{}> = () => {
    const groupInformation = useGroupRoomInformationStore((state) => state.groupInformation);
    const isOpen = useGroupRoomInformationStore((state) => state.isOpen);
    const [joinSent, setJoinSent] = useState(false);

    // Every new group details enables the join button again.
    useEffect(() => setJoinSent(false), [groupInformation]);

    if (!groupInformation?.isGuild) return null;

    const isNotMember = groupInformation.membershipType === GroupMembershipType.NOT_MEMBER;
    const canJoin = isNotMember && (groupInformation.type === GroupType.REGULAR || groupInformation.type === 4);
    const canRequest = isNotMember && groupInformation.type === GroupType.EXCLUSIVE;
    const buttonText = groupInformation.isOwner ? 'group.manage' : canJoin ? 'group.join' : canRequest ? 'group.requestmembership' : null;

    const handleButtonClick = () => {
        if (groupInformation.isOwner) return GetGroupManager(groupInformation.id);

        // A request leaves its button enabled; only the join button waits for the next group details.
        if (canJoin) setJoinSent(true);

        TryJoinGroup(groupInformation.id);
    };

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
                {buttonText && (
                    <div className="volt-group-room-info__button-wrap">
                        <Button
                            size={null}
                            fullWidth
                            disabled={canJoin && joinSent}
                            className="volt-groups-button volt-group-room-info__button"
                            onClick={handleButtonClick}
                        >
                            {LocalizeText(buttonText)}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};
