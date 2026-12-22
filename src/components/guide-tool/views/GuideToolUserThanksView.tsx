import { FC } from 'react';
import { LocalizeText } from '../../../api';
import feedbackImage from '../../../assets/images/guide-tool/user-feedback.png';
import { Text } from '../../../common';

export const GuideToolUserThanksView: FC<{}> = (props) => {
    return (
        <div className="volt-guide-tool-window">
            <Text bold>{LocalizeText('guide.help.request.user.thanks.info.title')}</Text>
            <Text>{LocalizeText('guide.help.request.user.thanks.info.desc')}</Text>
            <div className="volt-guide-tool-figure-row is-feedback">
                <img alt="" className="volt-guide-tool-picture is-feedback" draggable={false} src={feedbackImage} />
            </div>
        </div>
    );
};
