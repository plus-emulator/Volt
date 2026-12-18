import { CreateLinkEvent } from '@volt/renderer';
import { FC } from 'react';
import { LocalizeText } from '../../../api';
import { VoltCardHeaderView, VoltCardView } from '../../../common';
import { flatText, GroupButton, GroupText, GroupWindowTitle } from './GroupNativeLayout';
import { GroupRichText } from './GroupRichText';

const BAND_SURFACE = 0x3c3c3c;

export type GroupHcRequiredReason = 'manage' | 'join';

// club_required: 428x215 frame, a 427x125 dark band with the VIP icon (icon style 18) and the info text, the "More info" and Cancel
// links and a thick Join button, all below the 33px frame margin.
export const GroupHcRequiredView: FC<{ reason: GroupHcRequiredReason; onClose: () => void }> = ({ reason, onClose }) => {
    // HcRequiredWindowCtrl.onOpenCatalog: openVipPurchase opens the club center.
    const openClubCenter = () => {
        CreateLinkEvent('habboUI/open/hccenter');
        onClose();
    };

    return (
        <VoltCardView
            aria-label={LocalizeText('group.hcrequired.title')}
            className="volt-group-hc"
            frameStyle={3}
            isResizable={false}
            role="dialog"
            uniqueKey="group-hc-required"
        >
            <VoltCardHeaderView headerText="" onCloseClick={onClose} />
            <GroupWindowTitle title={LocalizeText('group.hcrequired.title')} width={428} />
            <div className="volt-group-hc__client">
                <div className="volt-group-hc__band" />
                <span className="volt-group-hc__icon" />
                <GroupRichText background={BAND_SURFACE} color={0xffffff} html={LocalizeText(`group.hcrequired.info.${reason}`)} width={265} x={131} y={28} />
                <div className="volt-group-hc__link" style={{ left: 131, top: 83, width: 282 }} onClick={openClubCenter}>
                    <GroupText
                        background={BAND_SURFACE}
                        overrides={{ color: 0x0078ff, underline: true }}
                        text={LocalizeText('group.hcrequired.moreinfo')}
                        textStyle="u_bold"
                        x={0}
                        y={0}
                    />
                </div>
                <div className="volt-group-hc__link" style={{ left: 35, top: 145, width: 152 }} onClick={onClose}>
                    <GroupText overrides={flatText(12, { underline: true })} text={LocalizeText('generic.cancel')} x={0} y={0} />
                </div>
                <GroupButton height={28} label={LocalizeText('group.hcrequired.join')} width={109} x={303} y={140} onClick={openClubCenter} />
            </div>
        </VoltCardView>
    );
};
