import {
    AddLinkEventTracker,
    GetSessionDataManager,
    GuideOnDutyStatusMessageEvent,
    GuideSessionAttachedMessageEvent,
    GuideSessionDetachedMessageEvent,
    GuideSessionEndedMessageEvent,
    GuideSessionErrorMessageEvent,
    GuideSessionInvitedToGuideRoomMessageEvent,
    GuideSessionMessageMessageEvent,
    GuideSessionOnDutyUpdateMessageComposer,
    GuideSessionPartnerIsTypingMessageEvent,
    GuideSessionStartedMessageEvent,
    ILinkEventTracker,
    PerkAllowancesMessageEvent,
    PerkEnum,
    RemoveLinkEventTracker
} from '@volt/renderer';
import { FC, useEffect } from 'react';
import { GuideSessionState, GuideToolMessage, GuideToolMessageGroup, LocalizeText, SendMessageComposer } from '../../api';
import { GuideToolEvent } from '../../events';
import { useMessageEvent, useUiEvent } from '../../hooks';
import { useGuideToolStore } from '../../state';
import { resetStores } from '../../state/resetStores';

const setState = useGuideToolStore.setState;
const getState = () => useGuideToolStore.getState();

const updateSessionState = (newState: string, replacement?: string) => {
    switch (newState) {
        case GuideSessionState.GUIDE_TOOL_MENU:
            setState({ headerText: LocalizeText('guide.help.guide.tool.title'), noCloseButton: false });
            break;
        case GuideSessionState.GUIDE_ACCEPT:
            setState({ headerText: LocalizeText('guide.help.request.guide.accept.title'), noCloseButton: true });
            break;
        case GuideSessionState.GUIDE_ONGOING:
            setState({ headerText: LocalizeText('guide.help.request.guide.ongoing.title', ['name'], [replacement]), noCloseButton: true });
            break;
        case GuideSessionState.USER_CREATE:
            setState({ headerText: LocalizeText('guide.help.request.user.create.title'), noCloseButton: false });
            break;
        case GuideSessionState.USER_PENDING:
            setState({ headerText: LocalizeText('guide.help.request.user.pending.title'), noCloseButton: true });
            break;
        case GuideSessionState.USER_ONGOING:
            setState({ headerText: LocalizeText('guide.help.request.user.ongoing.title', ['name'], [replacement]), noCloseButton: true });
            break;
        case GuideSessionState.USER_FEEDBACK:
            setState({ headerText: LocalizeText('guide.help.request.user.feedback.title'), noCloseButton: true });
            break;
        case GuideSessionState.USER_THANKS:
            setState({ headerText: LocalizeText('guide.help.request.user.thanks.title'), noCloseButton: false });
            break;
        case GuideSessionState.USER_NO_HELPERS:
            setState({ headerText: LocalizeText('guide.help.request.no_tour_guides.heading'), noCloseButton: false });
            break;
        case GuideSessionState.USER_SOMETHING_WRONG:
            setState({ headerText: LocalizeText('guide.help.request.user.guide.disconnected.error.heading'), noCloseButton: false });
            break;
    }

    setState({ sessionState: newState, isVisible: true });
};

const onGuideToolEvent = (event: GuideToolEvent) => {
    switch (event.type) {
        case GuideToolEvent.SHOW_GUIDE_TOOL:
            setState({ isVisible: true });
            return;
        case GuideToolEvent.HIDE_GUIDE_TOOL:
            setState({ isVisible: false });
            return;
        case GuideToolEvent.TOGGLE_GUIDE_TOOL:
            setState((state) => ({ isVisible: !state.isVisible }));
            return;
        case GuideToolEvent.CREATE_HELP_REQUEST:
            updateSessionState(GuideSessionState.USER_CREATE);
            return;
    }
};

const clearOngoingSession = () => setState({ ongoingUserId: 0, ongoingUsername: null, ongoingFigure: null, ongoingIsTyping: false, ongoingMessageGroups: [] });

/** Work the guide tool does for others: the toolbar opens it, and the server starts and runs guide sessions at any time. It runs also when a theme replaces the guide tool. */
export const GuideToolJobs: FC<{}> = () => {
    useUiEvent(GuideToolEvent.SHOW_GUIDE_TOOL, onGuideToolEvent);
    useUiEvent(GuideToolEvent.HIDE_GUIDE_TOOL, onGuideToolEvent);
    useUiEvent(GuideToolEvent.TOGGLE_GUIDE_TOOL, onGuideToolEvent);
    useUiEvent(GuideToolEvent.CREATE_HELP_REQUEST, onGuideToolEvent);

    useMessageEvent<PerkAllowancesMessageEvent>(PerkAllowancesMessageEvent, (event) => {
        const parser = event.getParser();

        if (!parser.isAllowed(PerkEnum.USE_GUIDE_TOOL) && getState().isOnDuty) {
            setState({ isOnDuty: false });
            SendMessageComposer(new GuideSessionOnDutyUpdateMessageComposer(false, false, false, false));
        }
    });

    useMessageEvent<GuideOnDutyStatusMessageEvent>(GuideOnDutyStatusMessageEvent, (event) => {
        const parser = event.getParser();

        setState({ isOnDuty: parser.onDuty, guidesOnDuty: parser.guidesOnDuty, helpersOnDuty: parser.helpersOnDuty, guardiansOnDuty: parser.guardiansOnDuty });
    });

    useMessageEvent<GuideSessionAttachedMessageEvent>(GuideSessionAttachedMessageEvent, (event) => {
        const parser = event.getParser();

        setState({ helpRequestDescription: parser.helpRequestDescription, helpRequestAverageTime: parser.roleSpecificWaitTime });

        if (parser.asGuide && getState().isOnDuty) updateSessionState(GuideSessionState.GUIDE_ACCEPT);

        if (!parser.asGuide) updateSessionState(GuideSessionState.USER_PENDING);
    });

    useMessageEvent<GuideSessionStartedMessageEvent>(GuideSessionStartedMessageEvent, (event) => {
        const parser = event.getParser();

        if (getState().isOnDuty) {
            setState({ ongoingUserId: parser.requesterUserId, ongoingUsername: parser.requesterName, ongoingFigure: parser.requesterFigure });
            updateSessionState(GuideSessionState.GUIDE_ONGOING, parser.requesterName);
        } else {
            setState({ ongoingUserId: parser.guideUserId, ongoingUsername: parser.guideName, ongoingFigure: parser.guideFigure });
            updateSessionState(GuideSessionState.USER_ONGOING, parser.guideName);
        }
    });

    useMessageEvent<GuideSessionPartnerIsTypingMessageEvent>(GuideSessionPartnerIsTypingMessageEvent, (event) => {
        const parser = event.getParser();

        setState({ ongoingIsTyping: parser.isTyping });
    });

    useMessageEvent<GuideSessionMessageMessageEvent>(GuideSessionMessageMessageEvent, (event) => {
        const parser = event.getParser();

        const messageGroups = [...getState().ongoingMessageGroups];

        let lastGroup = messageGroups[messageGroups.length - 1];

        if (!lastGroup || lastGroup.userId !== parser.senderId) {
            lastGroup = new GuideToolMessageGroup(parser.senderId);
            messageGroups.push(lastGroup);
        }

        lastGroup.addChat(new GuideToolMessage(parser.chatMessage));
        setState({ ongoingMessageGroups: messageGroups });
    });

    useMessageEvent<GuideSessionInvitedToGuideRoomMessageEvent>(GuideSessionInvitedToGuideRoomMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.roomId !== 0) {
            const { isOnDuty, ongoingUserId, ongoingMessageGroups } = getState();
            const messageGroups = [...ongoingMessageGroups];

            let lastGroup = messageGroups[messageGroups.length - 1];

            const guideId = isOnDuty ? GetSessionDataManager().userId : ongoingUserId;

            if (!lastGroup || lastGroup.userId !== guideId) {
                lastGroup = new GuideToolMessageGroup(guideId);
                messageGroups.push(lastGroup);
            }

            lastGroup.addChat(new GuideToolMessage(parser.roomName, parser.roomId));
            setState({ ongoingMessageGroups: messageGroups });
        }
    });

    useMessageEvent<GuideSessionEndedMessageEvent>(GuideSessionEndedMessageEvent, (event) => {
        if (getState().isOnDuty) {
            clearOngoingSession();
            updateSessionState(GuideSessionState.GUIDE_TOOL_MENU);
        } else {
            updateSessionState(GuideSessionState.USER_FEEDBACK);
        }
    });

    useMessageEvent<GuideSessionErrorMessageEvent>(GuideSessionErrorMessageEvent, (event) => {
        const parser = event.getParser();

        // SOMETHING_WRONG_REQUEST = 0, NO_HELPERS_AVAILABLE = 1, NO_GUARDIANS_AVAILABLE = 2

        switch (parser['errorCode']) {
            case 0:
                updateSessionState(GuideSessionState.USER_SOMETHING_WRONG);
                break;
            case 1:
            case 2:
                updateSessionState(GuideSessionState.USER_NO_HELPERS);
                break;
        }
    });

    useMessageEvent<GuideSessionDetachedMessageEvent>(GuideSessionDetachedMessageEvent, (event) => {
        clearOngoingSession();

        if (getState().isOnDuty) {
            updateSessionState(GuideSessionState.GUIDE_TOOL_MENU);
        } else {
            updateSessionState(GuideSessionState.USER_THANKS);
        }
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                switch (parts[1]) {
                    case 'tour':
                        //Create Tour Request
                        return;
                }
            },
            eventUrlPrefix: 'help/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useGuideToolStore), []);

    return null;
};
