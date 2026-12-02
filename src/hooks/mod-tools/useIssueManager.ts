import { GetSessionDataManager, PickIssuesMessageComposer, ReleaseIssuesMessageComposer } from '@volt/renderer';
import { PlaySound, SendMessageComposer, SoundNames } from '../../api';
import { bundlesFor, IssueManagerContext, ISSUE_STATE_OPEN, useIssueManagerStore } from './issueManagerStore';
import { MOD_WINDOW_SIZE, useModWindowTrackerStore } from './modWindowTrackerStore';

/**
 * What the issue manager calls out to: sending picks and releases, opening handlers and the new ticket sound. The moderation tools jobs
 * feed the manager with the issue messages, so the windows only read it.
 */
const issueManagerContext: IssueManagerContext = {
    get userId() {
        return GetSessionDataManager().userId;
    },
    pick: (issueIds, retry, retryCount, reason) => SendMessageComposer(new PickIssuesMessageComposer(issueIds, retry, retryCount, reason)),
    release: (issueIds) => SendMessageComposer(new ReleaseIssuesMessageComposer(issueIds)),
    // GI._rf0cee18d10867c: the handler of a bundle opens at the saved position (explicit position flag), replacing one that is already open
    openHandler: (bundleId) => {
        const { preferences } = useIssueManagerStore.getState();

        useModWindowTrackerStore.getState().show({ type: 'issueHandler', key: `${bundleId}`, ...MOD_WINDOW_SIZE.issueHandler, parent: null, at: { x: preferences.x, y: preferences.y } });
    },
    closeHandler: (bundleId) => useModWindowTrackerStore.getState().close('issueHandler', `${bundleId}`),
    refreshHandler: () => undefined,
    notifyNewIssue: () => PlaySound(SoundNames.MODTOOLS_NEW_TICKET),
    isBrowserOpen: () => {
        const entry = useModWindowTrackerStore.getState().get('issueBrowser', 'main');

        return entry != null && !entry.hidden;
    }
};

export const useIssueManager = (): IssueManagerContext => issueManagerContext;

export { bundlesFor, ISSUE_STATE_OPEN };
