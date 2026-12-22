import {
    AddLinkEventTracker,
    ForumDataMessageEvent,
    ForumsListMessageEvent,
    GuildForumThreadsEvent,
    ILinkEventTracker,
    PostMessageMessageEvent,
    PostThreadMessageEvent,
    RemoveLinkEventTracker,
    ThreadMessagesMessageEvent,
    UnreadForumsCountMessageEvent,
    UpdateThreadMessageEvent
} from '@volt/renderer';
import { FC, useEffect } from 'react';
import { GetConfigurationValue } from '../../../../api';
import { useMessageEvent } from '../../../../hooks';
import { useGroupForumUnreadStore, useGroupForumWindowStore } from '../../../../state';
import { onForumData, onForumMessages, onForumsList, onForumThreadCreated, onForumThreads, onForumThreadUpdated, onGroupForumLink, pollGroupForumUnreadCount, resetGroupForum } from './groupForumController';

// startPollingForUnreadForumsCount: every groupforum.poll.period seconds, 300 when not configured.
const DEFAULT_POLL_PERIOD = 300;

/**
 * Work the group forum does for others: the `groupforum/` links, the forum answers and the unread forums count the toolbar shows.
 * It runs also when a theme replaces the forum window, which reads `useGroupForumWindowStore`.
 */
export const GroupForumJobs: FC<{}> = () =>
{
    // Once at start, then every poll period.
    useEffect(() =>
    {
        const configuredPeriod = Number(GetConfigurationValue<number>('groupforum.poll.period', DEFAULT_POLL_PERIOD));
        const period = configuredPeriod > 0 ? configuredPeriod : DEFAULT_POLL_PERIOD;

        pollGroupForumUnreadCount();

        const interval = window.setInterval(pollGroupForumUnreadCount, period * 1000);

        return () => window.clearInterval(interval);
    }, []);

    useMessageEvent<ForumDataMessageEvent>(ForumDataMessageEvent, (event) => onForumData(event.getParser().extendedForumData));

    useMessageEvent<GuildForumThreadsEvent>(GuildForumThreadsEvent, (event) =>
    {
        const parser = event.getParser();

        onForumThreads(parser.groupId, parser.threads);
    });

    useMessageEvent<UnreadForumsCountMessageEvent>(UnreadForumsCountMessageEvent, (event) => useGroupForumUnreadStore.getState().setUnreadForumsCount(event.getParser().count));

    useMessageEvent<UpdateThreadMessageEvent>(UpdateThreadMessageEvent, (event) =>
    {
        const parser = event.getParser();

        onForumThreadUpdated(parser.groupId, parser.thread);
    });

    useMessageEvent<ThreadMessagesMessageEvent>(ThreadMessagesMessageEvent, (event) =>
    {
        const parser = event.getParser();

        onForumMessages(parser.groupId, parser.threadId, parser.messages);
    });

    useMessageEvent<PostThreadMessageEvent>(PostThreadMessageEvent, (event) =>
    {
        const parser = event.getParser();

        onForumThreadCreated(parser.groupId, parser.thread);
    });

    useMessageEvent<PostMessageMessageEvent>(PostMessageMessageEvent, () => useGroupForumWindowStore.setState({ compose: null }));

    useMessageEvent<ForumsListMessageEvent>(ForumsListMessageEvent, (event) => onForumsList(event.getParser()));

    useEffect(() => resetGroupForum, []);

    useEffect(() =>
    {
        const linkTracker: ILinkEventTracker = { linkReceived: onGroupForumLink, eventUrlPrefix: 'groupforum/' };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    return null;
};
