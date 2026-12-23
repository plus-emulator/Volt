import { FC } from 'react';
import { LocalizeText } from '../../../api';
import errorImage from '../../../assets/images/guide-tool/error-state.png';
import { Text } from '../../../common';

export const GuideToolUserSomethingWrogView: FC<{}> = (props) => {
    return (
        <div className="volt-guide-tool-window">
            <Text>{LocalizeText('guide.help.request.user.guide.disconnected.error.desc')}</Text>
            <div className="volt-guide-tool-figure-row is-error">
                <img alt="" className="volt-guide-tool-picture is-error" draggable={false} src={errorImage} />
            </div>
        </div>
    );
};
