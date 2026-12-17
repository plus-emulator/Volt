import DOMPurify from 'dompurify';
import { FC } from 'react';
import { useThemeLookActive } from '../../../plugins/useThemeLookActive';
import { IsTouchLayout, useVoltLayout, LocalizeText } from '../../../api';
import welcomeImage from '../../../assets/images/groups/native/group_welcome_info.png';
import { VoltCardContentView, VoltCardHeaderView, VoltCardView } from '../../../common';
import { GroupButton, GroupWindowTitle } from './GroupNativeLayout';
import { GroupRichText } from './GroupRichText';

// group_created_window: 358x381 frame, html text (22,10 311x150), group_welcome_info (20,140), Ok button (115,304 131x29),
// all below the 33px frame margin.
const AirGroupCreatedView: FC<{ onClose: () => void }> = ({ onClose }) => (
    <VoltCardView
        aria-label={LocalizeText('group.created.title')}
        className="volt-group-created"
        frameStyle={3}
        isResizable={false}
        role="dialog"
        uniqueKey="group-created"
    >
        <VoltCardHeaderView headerText="" onCloseClick={onClose} />
        <GroupWindowTitle title={LocalizeText('group.created.title')} width={358} />
        <GroupRichText html={LocalizeText('group.created.info')} width={311} x={22} y={43} />
        <img alt="" className="volt-group-created__image" draggable={false} src={welcomeImage} />
        <GroupButton height={29} label={LocalizeText('group.created.ok')} width={131} x={115} y={337} onClick={onClose} />
    </VoltCardView>
);

export const GroupCreatedView: FC<{ onClose: () => void }> = ({ onClose }) => {
    const themed = useThemeLookActive();
    const touch = IsTouchLayout(useVoltLayout());
    if (!themed && !touch) return <AirGroupCreatedView onClose={onClose} />;

    const title = LocalizeText('group.created.title');
    const info = DOMPurify.sanitize(LocalizeText('group.created.info'), { ALLOWED_TAGS: ['b', 'br'], ALLOWED_ATTR: [] });

    return (
        <VoltCardView uniqueKey="group-created" className="volt-group-welcome" role="dialog" aria-label={title} isResizable={false} touchPresentation="dialog">
            <VoltCardHeaderView headerText={title} onCloseClick={onClose} />
            <VoltCardContentView className="overflow-auto gap-3 p-3">
                <div dangerouslySetInnerHTML={{ __html: info }} />
                <img alt="" className="max-w-full self-center" draggable={false} src={welcomeImage} />
                <button type="button" className="habbo-btn-primary min-h-11" onClick={onClose}>{LocalizeText('group.created.ok')}</button>
            </VoltCardContentView>
        </VoltCardView>
    );
};
