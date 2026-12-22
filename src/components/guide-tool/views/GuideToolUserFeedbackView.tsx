import { GuideSessionFeedbackMessageComposer } from '@volt/renderer';
import { FC } from 'react';
import { LocalizeText, SendMessageComposer } from '../../../api';
import guideIcon from '../../../assets/images/guide-tool/guide-icon.png';
import feedbackImage from '../../../assets/images/guide-tool/user-feedback.png';
import { Button, Column, Flex, Text } from '../../../common';

interface GuideToolUserFeedbackViewProps {
    userName: string;
}

export const GuideToolUserFeedbackView: FC<GuideToolUserFeedbackViewProps> = (props) => {
    const { userName = null } = props;

    const giveFeedback = (recommend: boolean) => SendMessageComposer(new GuideSessionFeedbackMessageComposer(recommend));

    return (
        <div className="volt-guide-tool-window">
            <Flex className="volt-card-panel p-2" gap={1} justifyContent="between">
                <div className="volt-guide-tool-guide">
                    <img alt="" draggable={false} src={guideIcon} />
                    <Column gap={0}>
                        <Text bold>{userName}</Text>
                        <Text>{LocalizeText('guide.help.request.user.feedback.guide.desc')}</Text>
                    </Column>
                </div>
                <Button disabled variant="danger">
                    {LocalizeText('guide.help.common.report.link')}
                </Button>
            </Flex>
            <div className="flex flex-col gap-1">
                <Text bold>{LocalizeText('guide.help.request.user.feedback.closed.title')}</Text>
                <Text>{LocalizeText('guide.help.request.user.feedback.closed.desc')}</Text>
            </div>
            {userName && userName.length > 0 && (
                <>
                    <hr className="volt-card-divider m-0 mt-auto" />
                    <div className="volt-guide-tool-figure-row is-feedback">
                        <img alt="" className="volt-guide-tool-picture is-feedback" draggable={false} src={feedbackImage} />
                        <Text bold>
                            {LocalizeText('guide.help.request.user.feedback.question')}
                        </Text>
                        <div className="flex gap-1">
                            <Button fullWidth variant="success" onClick={(event) => giveFeedback(true)}>
                                {LocalizeText('guide.help.request.user.feedback.positive.button')}
                            </Button>
                            <Button fullWidth variant="danger" onClick={(event) => giveFeedback(false)}>
                                {LocalizeText('guide.help.request.user.feedback.negative.button')}
                            </Button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
