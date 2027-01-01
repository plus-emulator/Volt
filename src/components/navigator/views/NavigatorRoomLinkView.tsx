import { FC, useMemo, useState } from 'react';
import { FaCheck, FaCopy } from 'react-icons/fa';
import { CopyToClipboard, GetConfigurationValue, LocalizeText } from '../../../api';
import { LayoutRoomThumbnailView, VoltCardContentView, VoltCardHeaderView, VoltCardView } from '../../../common';
import { useNavigatorData } from '../../../hooks';

export class NavigatorRoomLinkViewProps {
    onCloseClick: () => void;
}

export const NavigatorRoomLinkView: FC<NavigatorRoomLinkViewProps> = (props) => {
    const { onCloseClick = null } = props;
    const { navigatorData } = useNavigatorData();
    const [copied, setCopied] = useState(false);

    const roomLink = useMemo(() => {
        if (!navigatorData.enteredGuestRoom) return '';

        return LocalizeText('navigator.embed.src', ['roomId'], [navigatorData.enteredGuestRoom.roomId.toString()], true).replace(
            '${url.prefix}',
            GetConfigurationValue<string>('url.prefix', '')
        );
    }, [navigatorData.enteredGuestRoom]);

    if (!navigatorData.enteredGuestRoom) return null;

    return (
        <VoltCardView
            touchPresentation="dialog"
            isResizable={false}
            windowName="navigator-room-link"
            className="volt-room-link min-w-0 w-[min(430px,calc(100vw-16px))] max-w-[calc(100vw-16px)] max-h-[calc(100vh-16px)]"
            theme="primary-slim"
        >
            <VoltCardHeaderView headerText={LocalizeText('navigator.embed.title')} onCloseClick={onCloseClick} />
            <VoltCardContentView className="flex items-center max-h-[calc(100vh-72px)]" overflow="auto">
                <div className="flex flex-col sm:flex-row gap-3 min-w-0 w-full items-center">
                    <LayoutRoomThumbnailView customUrl={navigatorData.enteredGuestRoom.officialRoomPicRef} roomId={navigatorData.enteredGuestRoom.roomId} />
                    <div className="flex flex-col min-w-0 w-full gap-1">
                        <strong>
                            {LocalizeText('navigator.embed.headline')}
                        </strong>
                        <span>{LocalizeText('navigator.embed.info')}</span>
                        <div className="volt-navigator-air__link-field">
                            <input
                                readOnly
                                aria-label={LocalizeText('navigator.embed.headline')}
                                className="form-control form-control-sm w-full min-w-0"
                                type="text"
                                value={roomLink}
                                onFocus={(event) => event.target.select()}
                            />
                            <button
                                type="button"
                                data-volt-part="button"
                                className="habbo-btn-primary inline-flex items-center justify-center cursor-pointer"
                                title={LocalizeText('generic.copy')}
                                aria-label={LocalizeText('generic.copy')}
                                onClick={() => void CopyToClipboard(roomLink).then(setCopied)}
                            >
                                {copied ? <FaCheck className="fa-icon" /> : <FaCopy className="fa-icon" />}
                            </button>
                        </div>
                    </div>
                </div>
            </VoltCardContentView>
        </VoltCardView>
    );
};
