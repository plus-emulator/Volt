import { GuideSessionOnDutyUpdateMessageComposer } from '@volt/renderer';
import { FC, useCallback, useState } from 'react';
import { GetConfigurationValue, GuideSessionState, LocalizeText, OpenUrl, SendMessageComposer } from '../../api';
import { VoltCardContentView, VoltCardHeaderView, VoltCardView } from '../../common';
import { useNotification } from '../../hooks';
import { useGuideToolStore } from '../../state';
import { GuideToolAcceptView } from './views/GuideToolAcceptView';
import { GuideToolMenuView } from './views/GuideToolMenuView';
import { GuideToolOngoingView } from './views/GuideToolOngoingView';
import { GuideToolUserCreateRequestView } from './views/GuideToolUserCreateRequestView';
import { GuideToolUserFeedbackView } from './views/GuideToolUserFeedbackView';
import { GuideToolUserNoHelpersView } from './views/GuideToolUserNoHelpersView';
import { GuideToolUserPendingView } from './views/GuideToolUserPendingView';
import { GuideToolUserSomethingWrogView } from './views/GuideToolUserSomethingWrogView';
import { GuideToolUserThanksView } from './views/GuideToolUserThanksView';

/** The guide tool window. The UI events and session packets that open and drive it run in `GuideToolJobs`. */
export const GuideToolView: FC<{}> = (props) => {
    const isVisible = useGuideToolStore((state) => state.isVisible);
    const headerText = useGuideToolStore((state) => state.headerText);
    const noCloseButton = useGuideToolStore((state) => state.noCloseButton);
    const sessionState = useGuideToolStore((state) => state.sessionState);

    const isOnDuty = useGuideToolStore((state) => state.isOnDuty);
    const [isHandlingBullyReports, setIsHandlingBullyReports] = useState<boolean>(false);
    const [isHandlingGuideRequests, setIsHandlingGuideRequests] = useState<boolean>(false);
    const [isHandlingHelpRequests, setIsHandlingHelpRequests] = useState<boolean>(false);

    const helpersOnDuty = useGuideToolStore((state) => state.helpersOnDuty);
    const guidesOnDuty = useGuideToolStore((state) => state.guidesOnDuty);
    const guardiansOnDuty = useGuideToolStore((state) => state.guardiansOnDuty);

    const [userRequest, setUserRequest] = useState<string>('');

    const helpRequestDescription = useGuideToolStore((state) => state.helpRequestDescription);
    const helpRequestAverageTime = useGuideToolStore((state) => state.helpRequestAverageTime);

    const ongoingUserId = useGuideToolStore((state) => state.ongoingUserId);
    const ongoingUsername = useGuideToolStore((state) => state.ongoingUsername);
    const ongoingFigure = useGuideToolStore((state) => state.ongoingFigure);
    const ongoingIsTyping = useGuideToolStore((state) => state.ongoingIsTyping);
    const ongoingMessageGroups = useGuideToolStore((state) => state.ongoingMessageGroups);

    const { simpleAlert = null } = useNotification();

    const processAction = useCallback(
        (action: string) => {
            switch (action) {
                case 'close':
                    useGuideToolStore.setState({ isVisible: false, sessionState: GuideSessionState.GUIDE_TOOL_MENU });
                    setUserRequest('');
                    return;
                case 'toggle_duty':
                    if (!isHandlingBullyReports && !isHandlingGuideRequests && !isHandlingHelpRequests) {
                        simpleAlert(
                            LocalizeText('guide.help.guide.tool.noqueueselected.message'),
                            null,
                            null,
                            null,
                            LocalizeText('guide.help.guide.tool.noqueueselected.caption'),
                            null
                        );
                        return;
                    }

                    const v = useGuideToolStore.getState().isOnDuty;

                    SendMessageComposer(
                        new GuideSessionOnDutyUpdateMessageComposer(
                            !v,
                            v ? false : isHandlingGuideRequests,
                            v ? false : isHandlingHelpRequests,
                            v ? false : isHandlingBullyReports
                        )
                    );
                    useGuideToolStore.setState({ isOnDuty: !v });

                    return;
                case 'forum_link':
                    const url: string = GetConfigurationValue<string>('group.homepage.url', '').replace(
                        '%groupid%',
                        GetConfigurationValue<string>('guide.help.alpha.groupid', '0')
                    );
                    if (url) OpenUrl(new URL(url, window.location.href).href);
                    return;
            }
        },
        [isHandlingBullyReports, isHandlingGuideRequests, isHandlingHelpRequests, simpleAlert]
    );

    if (!isVisible) return null;

    return (
        <VoltCardView windowName="guide-tool" className="volt-guide-tool" theme="primary-slim">
            <VoltCardHeaderView headerText={headerText ?? LocalizeText('guide.help.guide.tool.title')} noCloseButton={noCloseButton} onCloseClick={(event) => processAction('close')} />
            <VoltCardContentView className="text-black">
                {sessionState === GuideSessionState.GUIDE_TOOL_MENU && (
                    <GuideToolMenuView
                        guardiansOnDuty={guardiansOnDuty}
                        guidesOnDuty={guidesOnDuty}
                        helpersOnDuty={helpersOnDuty}
                        isHandlingBullyReports={isHandlingBullyReports}
                        isHandlingGuideRequests={isHandlingGuideRequests}
                        isHandlingHelpRequests={isHandlingHelpRequests}
                        isOnDuty={isOnDuty}
                        processAction={processAction}
                        setIsHandlingBullyReports={setIsHandlingBullyReports}
                        setIsHandlingGuideRequests={setIsHandlingGuideRequests}
                        setIsHandlingHelpRequests={setIsHandlingHelpRequests}
                    />
                )}
                {sessionState === GuideSessionState.GUIDE_ACCEPT && (
                    <GuideToolAcceptView helpRequestAverageTime={helpRequestAverageTime} helpRequestDescription={helpRequestDescription} />
                )}
                {[GuideSessionState.GUIDE_ONGOING, GuideSessionState.USER_ONGOING].includes(sessionState) && (
                    <GuideToolOngoingView
                        isGuide={isOnDuty}
                        isTyping={ongoingIsTyping}
                        messageGroups={ongoingMessageGroups}
                        userFigure={ongoingFigure}
                        userId={ongoingUserId}
                        userName={ongoingUsername}
                    />
                )}
                {sessionState === GuideSessionState.USER_CREATE && <GuideToolUserCreateRequestView setUserRequest={setUserRequest} userRequest={userRequest} />}
                {sessionState === GuideSessionState.USER_PENDING && (
                    <GuideToolUserPendingView helpRequestAverageTime={helpRequestAverageTime} helpRequestDescription={helpRequestDescription} />
                )}
                {sessionState === GuideSessionState.USER_FEEDBACK && <GuideToolUserFeedbackView userName={ongoingUsername} />}
                {sessionState === GuideSessionState.USER_THANKS && <GuideToolUserThanksView />}
                {sessionState === GuideSessionState.USER_NO_HELPERS && <GuideToolUserNoHelpersView />}
                {sessionState === GuideSessionState.USER_SOMETHING_WRONG && <GuideToolUserSomethingWrogView />}
            </VoltCardContentView>
        </VoltCardView>
    );
};
