import { FC } from 'react';
import { localizeWithFallback } from '../../../../api';
import { Button, VoltCardContentView, VoltCardHeaderView, VoltCardView } from '../../../../common';
import { PollSessionState } from '../../../../hooks';

interface PollOfferViewProps {
    session: PollSessionState;
    onAccept: (pollId: number) => void;
    onReject: (pollId: number) => void;
    onLater: (pollId: number) => void;
}

/**
 * `poll_offer` (382x250): a dark header strip with Frank and the headline, the summary in a
 * bordered box, then "Cancel..." and "Later..." as links beside the OK button. The header
 * close behaves like "Cancel..." (the server hears the rejection); "Later..." sends nothing.
 * Once a button answered, the others are ignored (`PollOfferDialog.state`).
 */
export const PollOfferView: FC<PollOfferViewProps> = (props) => {
    const { session = null, onAccept = null, onReject = null, onLater = null } = props;

    if (!session) return null;

    const locked = session.offerState !== 'unknown';

    const guard = (action: (pollId: number) => void) => () => {
        if (locked) return;

        action?.(session.id);
    };

    return (
        <VoltCardView touchPresentation="dialog" className="volt-poll-offer" theme="primary-slim" uniqueKey={`poll-offer-${session.id}`}>
            <VoltCardHeaderView headerText={localizeWithFallback('poll_offer_window', 'Poll')} onCloseClick={guard(onReject)} />
            <VoltCardContentView className="volt-poll-offer-content" gap={0}>
                <div className="volt-poll-offer-header">
                    <div className="volt-poll-offer-portrait" />
                    <div className="volt-poll-offer-headline" data-testid="poll-offer-headline">
                        {session.headline || localizeWithFallback('poll_offer_title', 'Poll')}
                    </div>
                </div>
                <div className="volt-poll-offer-body">
                    <div className="volt-poll-offer-summary" data-testid="poll-offer-summary">
                        {session.summary || localizeWithFallback('poll.default.summary', "We'd like to ask something...")}
                    </div>
                    <div className="volt-poll-offer-options">
                        <button className="volt-poll-link" disabled={locked} type="button" onClick={guard(onReject)}>
                            {localizeWithFallback('cancel', 'Cancel')}...
                        </button>
                        <button className="volt-poll-link" disabled={locked} type="button" onClick={guard(onLater)}>
                            {localizeWithFallback('poll_offer_later', 'Later...')}
                        </button>
                        <Button className="volt-poll-ok" disabled={locked} variant="primary" onClick={guard(onAccept)}>
                            {localizeWithFallback('ok', 'OK')}
                        </Button>
                    </div>
                </div>
            </VoltCardContentView>
        </VoltCardView>
    );
};
