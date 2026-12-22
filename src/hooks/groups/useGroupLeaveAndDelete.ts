import { GetSessionDataManager, GroupConfirmMemberRemoveEvent, GroupDeleteComposer, GroupInformationParser, GroupRemoveMemberComposer } from '@volt/renderer';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { GetConfigurationValue, LocalizeText, SendMessageComposer } from '../../api';
import { useMessageEvent } from '../events';
import { useNotification } from '../notification';
import { useGroupMemberRemoval } from './useGroupMemberRemoval';

/** Leave and delete for a shown group. A confirmation only acts while its group is still the one shown. */
export const useGroupLeaveAndDelete = (group: GroupInformationParser, onLeft: () => void) => {
    const { showConfirm } = useNotification();
    const { request: requestMemberRemoval, claimReply, isCurrentSession } = useGroupMemberRemoval();
    const shownGroupIdRef = useRef(group.id);
    const confirmOpenRef = useRef(false);
    const onLeftRef = useRef(onLeft);

    useLayoutEffect(() => {
        shownGroupIdRef.current = group.id;
        onLeftRef.current = onLeft;
    });

    useEffect(() => {
        confirmOpenRef.current = false;
    }, [group.id]);

    useEffect(
        () => () => {
            shownGroupIdRef.current = 0;
        },
        []
    );

    useMessageEvent<GroupConfirmMemberRemoveEvent>(GroupConfirmMemberRemoveEvent, (event) => {
        const parser = event.getParser();
        const removal = claimReply(parser.userId);

        if (!removal || removal.groupId !== shownGroupIdRef.current) return;

        let isSent = false;

        confirmOpenRef.current = true;
        showConfirm(
            LocalizeText(
                parser.furnitureCount > 0 ? 'group.leaveconfirm.desc' : 'group.leaveconfirm_nofurni.desc',
                ['amount'],
                [parser.furnitureCount.toString()]
            ),
            () => {
                confirmOpenRef.current = false;

                if (isSent || removal.groupId !== shownGroupIdRef.current || !isCurrentSession(removal)) return;

                isSent = true;
                SendMessageComposer(new GroupRemoveMemberComposer(removal.groupId, removal.userId));
                onLeftRef.current();
            },
            () => {
                confirmOpenRef.current = false;
            },
            LocalizeText('generic.ok'),
            LocalizeText('generic.cancel'),
            LocalizeText('group.leaveconfirm.title')
        );
    });

    const leave = () => {
        if (confirmOpenRef.current) return;

        requestMemberRemoval(group.id, GetSessionDataManager().userId);
    };

    const deleteGroup = () => {
        const groupId = group.id;
        let isSent = false;

        showConfirm(
            LocalizeText('group.deleteconfirm.desc'),
            () => {
                if (isSent || groupId !== shownGroupIdRef.current) return;

                isSent = true;
                SendMessageComposer(new GroupDeleteComposer(groupId));
            },
            null,
            LocalizeText('generic.ok'),
            LocalizeText('generic.cancel'),
            LocalizeText('group.deleteconfirm.title')
        );
    };

    const canDelete =
        group.isGuild && GetConfigurationValue<boolean>('group.deletion.enabled', true) && (group.isOwner || GetSessionDataManager().hasSecurity(5));

    return { canDelete, leave, deleteGroup };
};
