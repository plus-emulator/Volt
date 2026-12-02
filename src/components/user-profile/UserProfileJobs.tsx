import {
    ExtendedProfileChangedMessageEvent,
    RelationshipStatusInfoEvent,
    RoomEngineObjectEvent,
    RoomObjectCategory,
    RoomObjectType,
    UserCurrentBadgesComposer,
    UserCurrentBadgesEvent,
    UserProfileEvent,
    UserRelationshipsComposer
} from '@volt/renderer';
import { FC, useEffect } from 'react';
import { GetRoomSession, GetUserProfile, SendMessageComposer } from '../../api';
import { useMessageEvent, useVoltEvent } from '../../hooks';
import { useUserProfileStore } from '../../state';
import { resetStores } from '../../state/resetStores';

/** Work the extended profile does for others: other parts ask the server for a profile, and its answer opens the window. It runs also when a theme replaces the profile. */
export const UserProfileJobs: FC<{}> = () => {
    useMessageEvent<UserCurrentBadgesEvent>(UserCurrentBadgesEvent, (event) => {
        const parser = event.getParser();
        const { userProfile, setUserBadges } = useUserProfileStore.getState();

        if (!userProfile || parser.userId !== userProfile.id) return;

        setUserBadges(parser.badgeDetails);
    });

    useMessageEvent<RelationshipStatusInfoEvent>(RelationshipStatusInfoEvent, (event) => {
        const parser = event.getParser();
        const { userProfile, setUserRelationships } = useUserProfileStore.getState();

        if (!userProfile || parser.userId !== userProfile.id) return;

        setUserRelationships(parser);
    });

    useMessageEvent<UserProfileEvent>(UserProfileEvent, (event) => {
        const parser = event.getParser();

        useUserProfileStore.getState().showProfile(parser);

        SendMessageComposer(new UserCurrentBadgesComposer(parser.id));
        SendMessageComposer(new UserRelationshipsComposer(parser.id));
    });

    useMessageEvent<ExtendedProfileChangedMessageEvent>(ExtendedProfileChangedMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.userId != useUserProfileStore.getState().userProfile?.id) return;

        GetUserProfile(parser.userId);
    });

    useVoltEvent<RoomEngineObjectEvent>(RoomEngineObjectEvent.SELECTED, (event) => {
        if (!useUserProfileStore.getState().userProfile) return;

        if (event.category !== RoomObjectCategory.UNIT) return;

        const userData = GetRoomSession().userDataManager.getUserDataByIndex(event.objectId);

        if (userData.type !== RoomObjectType.USER) return;

        GetUserProfile(userData.webID);
    });

    useEffect(() => () => resetStores(useUserProfileStore), []);

    return null;
};
