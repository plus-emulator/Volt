import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect, useRef } from 'react';
import { ReportState, ReportType } from '../../api';
import { WidgetErrorBoundary } from '../../common';
import { useHelp } from '../../hooks';
import { useHelpWindowStore } from '../../state';
import { NameChangeView } from './views/name-change/NameChangeView';
import { resetStores } from '../../state/resetStores';

/** Work the help does for others: the `help/` link and the name change window the own avatar menu opens. It runs also when a theme replaces the help. */
export const HelpJobs: FC<{}> = () => {
    const { activeReport, setActiveReport } = useHelp();
    const hasActiveReport = activeReport !== null;
    const hasActiveReportRef = useRef(hasActiveReport);

    useEffect(() => {
        hasActiveReportRef.current = hasActiveReport;
    }, [hasActiveReport]);

    useEffect(() => {
        const onClose = () => {
            setActiveReport(null);
            useHelpWindowStore.getState().setVisible(false);
        };

        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');
                switch (parts[1]) {
                    case 'show':
                        useHelpWindowStore.getState().setVisible(true);
                        break;
                    case 'hide':
                        onClose();
                        break;
                    case 'toggle':
                        if (hasActiveReportRef.current) onClose();
                        else useHelpWindowStore.getState().toggleVisible();
                        break;
                    case 'report':
                        if (parts.length >= 5 && parts[2] === 'room') {
                            const roomId = Number.parseInt(parts[3], 10);
                            if (Number.isFinite(roomId)) {
                                setActiveReport({
                                    reportType: ReportType.ROOM,
                                    currentStep: ReportState.SELECT_TOPICS,
                                    roomId,
                                    roomName: unescape(parts.slice(4).join('/')),
                                    reportedUserId: -1,
                                    reportedChats: [],
                                    cfhCategory: -1,
                                    cfhTopic: -1,
                                    messageId: -1,
                                    threadId: -1,
                                    groupId: -1,
                                    extraData: '',
                                    roomObjectId: -1,
                                    message: ''
                                });
                            }
                        }
                        break;
                }
            },
            eventUrlPrefix: 'help/'
        };
        AddLinkEventTracker(linkTracker);
        return () => RemoveLinkEventTracker(linkTracker);
    }, [setActiveReport]);

    useEffect(() => () => resetStores(useHelpWindowStore), []);

    // The window has its own guard, so an error in it does not stop the help work.
    return (
        <WidgetErrorBoundary name="NameChange">
            <NameChangeView />
        </WidgetErrorBoundary>
    );
};
