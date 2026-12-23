import { GuideSessionRequesterCancelsMessageComposer } from '@volt/renderer';
import { FC } from 'react';
import { LocalizeText, SendMessageComposer } from '../../../api';
import pendingImage from '../../../assets/images/guide-tool/user-pending.png';
import { Button, Column, Text } from '../../../common';

interface GuideToolUserPendingViewProps {
    helpRequestDescription: string;
    helpRequestAverageTime: number;
}

export const GuideToolUserPendingView: FC<GuideToolUserPendingViewProps> = (props) => {
    const { helpRequestDescription = null, helpRequestAverageTime = 0 } = props;

    const cancelRequest = () => SendMessageComposer(new GuideSessionRequesterCancelsMessageComposer());

    return (
        <div className="volt-guide-tool-window">
            <Column className="volt-card-panel volt-guide-tool-request" gap={0}>
                <img alt="" className="volt-guide-tool-picture is-pending" draggable={false} src={pendingImage} />
                <Text bold>{LocalizeText('guide.help.request.guide.accept.request.title')}</Text>
                <Text variant="muted">{LocalizeText('guide.help.request.type.1')}</Text>
                <Text textBreak wrap className="volt-guide-tool-request-text">
                    {helpRequestDescription}
                </Text>
            </Column>
            <div className="flex flex-col gap-1">
                <Text bold>{LocalizeText('guide.help.request.user.pending.info.title')}</Text>
                <Text>{LocalizeText('guide.help.request.user.pending.info.message')}</Text>
                <Text>{LocalizeText('guide.help.request.user.pending.info.waiting', ['waitingtime'], [helpRequestAverageTime.toString()])}</Text>
            </div>
            <Button variant="danger" onClick={cancelRequest}>
                {LocalizeText('guide.help.request.user.pending.cancel.button')}
            </Button>
        </div>
    );
};
