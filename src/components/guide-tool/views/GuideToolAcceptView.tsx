import { GuideSessionGuideDecidesMessageComposer } from '@volt/renderer';
import { FC } from 'react';
import { LocalizeText, SendMessageComposer } from '../../../api';
import acceptImage from '../../../assets/images/guide-tool/guide-accept.png';
import { Button, Text } from '../../../common';

interface GuideToolAcceptViewProps {
    helpRequestDescription: string;
    helpRequestAverageTime: number;
}

export const GuideToolAcceptView: FC<GuideToolAcceptViewProps> = (props) => {
    const { helpRequestDescription = null, helpRequestAverageTime = 0 } = props;

    const answerRequest = (response: boolean) => SendMessageComposer(new GuideSessionGuideDecidesMessageComposer(response));

    return (
        <div className="volt-guide-tool-window">
            <div className="volt-card-panel volt-guide-tool-request flex flex-col gap-0">
                <img alt="" className="volt-guide-tool-picture is-accept" draggable={false} src={acceptImage} />
                <Text bold>{LocalizeText('guide.help.request.guide.accept.request.title')}</Text>
                <Text variant="muted">{LocalizeText('guide.help.request.type.1')}</Text>
                <Text textBreak wrap className="volt-guide-tool-request-text">
                    {helpRequestDescription}
                </Text>
            </div>
            <div className="flex flex-col gap-1">
                <Button variant="success" onClick={(event) => answerRequest(true)}>
                    {LocalizeText('guide.help.request.guide.accept.accept.button')}
                </Button>
                <Button variant="danger" onClick={(event) => answerRequest(false)}>
                    {LocalizeText('guide.help.request.guide.accept.skip.link')}
                </Button>
            </div>
        </div>
    );
};
