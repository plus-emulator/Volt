import {
    ExtendedForumData,
    GetMessagesMessageComposer,
    GuildForumThread,
    MessageData,
    ModerateMessageMessageComposer,
    PostMessageMessageEvent,
    PostThreadMessageEvent,
    ThreadMessagesMessageEvent,
    UpdateMessageMessageEvent,
    UpdateThreadMessageEvent
} from '@volt/renderer';
import { FC, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GetUserProfile, LocalizeText, ReportType, SendMessageComposer } from '../../../../api';
import hideIcon from '../../../../assets/images/groups/native/forum_forum_hide.png';
import replyIcon from '../../../../assets/images/groups/native/forum_reply.png';
import reportIcon from '../../../../assets/images/groups/native/forum_forum_report.png';
import unhideIcon from '../../../../assets/images/groups/native/forum_forum_unhide.png';
import { ClassicScrollAreaView, LayoutAvatarImageView } from '../../../../common';
import { SubpixelText } from '../../../../common/native-text/SubpixelText';
import { useHelp, useMessageEvent } from '../../../../hooks';
import { flatText, GroupText } from '../GroupNativeLayout';
import { GroupRichText } from '../GroupRichText';
import { escapeForumText, FORUM_PAGE_SIZE, FORUM_SURFACE, stripTags, ForumButton, forumAge, forumMessageBlocks, forumQuote, ForumPager, ForumTextBlock } from './GroupForumLayout';
import { forumPermissionText } from './GroupForumThreadListView';

// Message states: 0 and 1 are visible, 10 is hidden by a group administrator, 20 deleted by Hotel staff.
const MESSAGE_VISIBLE = 1;
const MESSAGE_HIDDEN_BY_ADMIN = 10;
const MESSAGE_DELETED_BY_STAFF = 20;
const MESSAGE_NEW = -1;

const QUOTE_SURFACE = 0xcccccc;

const toCss = (color: number) => '#' + color.toString(16).padStart(6, '0');

/** MessageListView.addTextBlock: a quote is indented 20px on both sides and drawn on grey. */
const ForumMessageBlock: FC<{ block: ForumTextBlock; background: number; width: number }> = ({ block, background, width }) =>
{
    // An auto size text window: int(textHeight + 4) for the field, plus its 2px margins.
    const [height, setHeight] = useState(21);
    const onLayout = useCallback((lineCount: number, lineHeight: number) => setHeight(Math.floor(lineCount * lineHeight + 4) + 4), []);
    const indent = block.isQuote ? 20 : 0;
    const surface = block.isQuote ? QUOTE_SURFACE : background;

    return (
        <div className="volt-forum__message-block" style={{ marginLeft: 6 + indent, width: width - 2 * indent, height, background: block.isQuote ? toCss(surface) : undefined }}>
            <GroupRichText background={surface} html={block.html} width={width - 2 * indent - 4} x={2} y={2} onLayout={onLayout} />
        </div>
    );
};

interface GroupForumThreadViewProps {
    forumData: ExtendedForumData;
    groupId: number;
    threadId: number;
    initialThread: GuildForumThread;
    /** The page to open and the message of it to scroll to (a link to one message). */
    initialPageIndex: number;
    scrollIndex: number;
    /** That page, when it came with the window; it is not asked for again. */
    openedMessages?: MessageData[] | null;
    onBack: () => void;
    /** GroupForumController.getThreadLastReadMessageIndex. */
    getLastReadMessageIndex: (thread: GuildForumThread) => number;
    /** GroupForumController.updateUnreadMessageCounts(messageId, threadId, messageIndex). */
    onMessagesSeen: (messageId: number, threadId: number, messageIndex: number) => void;
    onReply: (subject: string, quote?: string) => void;
}

export const GroupForumThreadView: FC<GroupForumThreadViewProps> = ({
    forumData,
    groupId,
    threadId,
    initialThread,
    initialPageIndex,
    scrollIndex,
    openedMessages = null,
    getLastReadMessageIndex,
    onBack,
    onMessagesSeen,
    onReply
}) => {
    const [messages, setMessages] = useState<{ message: MessageData; isNew: boolean }[]>([]);
    const [thread, setThread] = useState<GuildForumThread>(initialThread);
    const [pageIndex, setPageIndex] = useState<number>(initialPageIndex);
    const viewportRef = useRef<HTMLDivElement>(null);
    const pendingScroll = useRef<number>(scrollIndex);
    const isOpeningPage = useRef(!!openedMessages);
    // MessageListView.updateItemSizesInternal: an item is 2px narrower than the list's scrollable window, so it fills the list until the scrollbar shows.
    const [itemWidth, setItemWidth] = useState(0);
    const { report = null } = useHelp();
    const canModerate = forumData?.canModerate ?? false;
    const isStaff = forumData?.isStaff ?? false;
    const canReport = forumData?.canReport ?? false;
    const canPost = forumData?.canPostMessage ?? false;
    const totalMessages = thread?.totalMessages ?? messages.length;
    const pageCount = Math.ceil(totalMessages / FORUM_PAGE_SIZE);

    const showMessages = (page: MessageData[]) => {
        const lastReadIndex = thread ? getLastReadMessageIndex(thread) : Infinity;

        setMessages(page.map((message) => ({ message, isNew: message.messageIndex > lastReadIndex })));

        // updateUnreadMessageCounts: the newest message of the page counts as seen; the marker is sent when the forum is left (GroupForumController.markForumAsRead).
        const last = page.at(-1);

        if (last) onMessagesSeen(last.messageId, last.threadId, last.messageIndex);
    };

    useMessageEvent<ThreadMessagesMessageEvent>(ThreadMessagesMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.groupId === groupId && parser.threadId === threadId && parser.startIndex === pageIndex * FORUM_PAGE_SIZE) showMessages(parser.messages);
    });

    // GroupForumController.onPostMessageMessage: the page that holds the new message is asked for, so the window goes to it.
    useMessageEvent<PostMessageMessageEvent>(PostMessageMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.groupId !== groupId || parser.threadId !== threadId) return;

        const page = Math.floor(parser.message.messageIndex / FORUM_PAGE_SIZE);

        setThread((previous) => (previous ? Object.assign(Object.create(Object.getPrototypeOf(previous)), previous, { _totalMessages: Math.max(previous.totalMessages, parser.message.messageIndex + 1) }) : previous));

        if (page !== pageIndex) setPageIndex(page);
        else SendMessageComposer(new GetMessagesMessageComposer(groupId, threadId, page * FORUM_PAGE_SIZE, FORUM_PAGE_SIZE));
    });

    useMessageEvent<UpdateMessageMessageEvent>(UpdateMessageMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.groupId !== groupId || parser.threadId !== threadId) return;

        setMessages((previous) => previous.map((row) => (row.message.messageId === parser.message.messageId ? { message: parser.message, isNew: false } : row)));
    });

    useMessageEvent<PostThreadMessageEvent>(PostThreadMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.groupId === groupId && parser.thread.threadId === threadId) setThread(parser.thread);
    });

    useMessageEvent<UpdateThreadMessageEvent>(UpdateThreadMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.groupId === groupId && parser.thread.threadId === threadId) setThread(parser.thread);
    });

    // A link to one message scrolls its page to that message once (MessageListView.scrollToSpecificElement): the list scrolls to the
    // bottom of the message before it, so the 1px gap between messages stays above the message.
    useEffect(() => {
        const viewport = viewportRef.current;
        const index = pendingScroll.current;

        if (!viewport || messages.length === 0 || index <= 0) return;

        pendingScroll.current = 0;

        const previous = viewport.querySelectorAll<HTMLElement>('.volt-forum__message')[index - 1];

        if (previous) viewport.scrollTop = previous.offsetTop + previous.offsetHeight;
    }, [messages]);

    useLayoutEffect(() => {
        const viewport = viewportRef.current;

        if (!viewport) return;

        const measure = () => setItemWidth(viewport.clientWidth - 2);
        const observer = new ResizeObserver(measure);

        measure();
        observer.observe(viewport);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!groupId || !threadId) return;

        if (isOpeningPage.current) {
            isOpeningPage.current = false;
            showMessages(openedMessages);

            return;
        }

        SendMessageComposer(new GetMessagesMessageComposer(groupId, threadId, pageIndex * FORUM_PAGE_SIZE, FORUM_PAGE_SIZE));
    }, [groupId, threadId, pageIndex]);

    const quoteOf = (message: MessageData) => forumQuote(message);

    // MessageListView.handleButtonVisibility: moderators hide a message, show one hidden by an admin again, and only staff show one deleted by staff.
    const hideActionOf = (state: number): 'hide' | 'unhide' | null => {
        if (!canModerate) return null;
        if (state === MESSAGE_HIDDEN_BY_ADMIN) return 'unhide';
        if (state === MESSAGE_DELETED_BY_STAFF) return isStaff ? 'unhide' : null;

        return 'hide';
    };

    // GroupForumController.deleteMessage hides with 10, or 20 for staff; unDeleteMessage sends 1.
    const moderate = (message: MessageData, action: 'hide' | 'unhide') => {
        const state = action === 'unhide' ? MESSAGE_VISIBLE : isStaff ? MESSAGE_DELETED_BY_STAFF : MESSAGE_HIDDEN_BY_ADMIN;

        SendMessageComposer(new ModerateMessageMessageComposer(groupId, threadId, message.messageId, state));
    };

    const subject = thread?.header ?? '';
    // openMessagesList: the footer Reply needs the permission, and a locked thread only takes replies from moderators.
    const isLocked = !!thread?.isLocked && !canModerate;
    const canReply = canPost && !isLocked;
    const getStatusText = (): string => {
        if (!canPost) return forumData?.postMessagePermissionError ? forumPermissionText(forumData.postMessagePermissionError, 'operation_post_message') : '';

        return isLocked && forumData?.moderatePermissionError ? forumPermissionText(forumData.moderatePermissionError, 'operation_post_in_locked') : '';
    };
    const statusText = getStatusText();

    return (
        <>
            <GroupText background={FORUM_SURFACE} height={25} overrides={flatText(16, { bold: true, color: 0xa6a6a2 })} text={subject} width={541} x={0} y={115} />
            <div className="volt-forum__list">
                <ClassicScrollAreaView className="volt-forum__scroll is-messages" contentClassName="volt-forum__scroll-content" minThumbSize={26} scrollStep={127} viewportRef={viewportRef}>
                    {messages.map(({ message, isNew }) => {
                        // MessageListView.createListItem: a new message is drawn as state -1, cream and with its own text, whatever its real state.
                        const state = isNew ? MESSAGE_NEW : message.state;
                        const isHiddenByAdmin = state === MESSAGE_HIDDEN_BY_ADMIN;
                        const isDeleted = state === MESSAGE_DELETED_BY_STAFF;
                        const panelColor = isDeleted ? 0xffdfd2 : isHiddenByAdmin ? 0xd7d7cf : 0xc6eff9;
                        const textColor = isDeleted ? 0xffc6ba : isHiddenByAdmin ? 0xe9e9e0 : isNew ? 0xfff4d9 : 0xffffff;
                        // A message deleted by staff reads as such for everyone but staff, any other hidden one for everyone but moderators.
                        const isModerationMessage = (isDeleted && !isStaff) || (state > 1 && !canModerate);
                        const getModerationMessage = (): string => {
                            if (isHiddenByAdmin) return LocalizeText('groupforum.view.message_hidden_by_admin', ['ADMIN_NAME', 'admin_name'], [message.adminName, message.adminName]);
                            if (isDeleted) return LocalizeText('groupforum.view.message_hidden_by_staff', ['ADMIN_NAME', 'admin_name'], [message.adminName, message.adminName]);

                            return '';
                        };
                        const blocks = isModerationMessage ? [{ html: escapeForumText(getModerationMessage()), isQuote: false }] : forumMessageBlocks(message.messageText);
                        const hideAction = hideActionOf(state);
                        const actions = (hideAction ? 1 : 0) + (canReport ? 1 : 0) + (canPost ? 1 : 0);
                        const actionsWidth = actions * 22;
                        // message_text: x 6 in the text container, which starts after the 130px author column.
                        const textWidth = itemWidth - 130 - 6;

                        return (
                            <div key={message.messageId} className="volt-forum__message" style={{ width: itemWidth }}>
                                <div className="volt-forum__message-bar">
                                    <GroupText background={0x227aad} overrides={{ color: 0xeeeeee }} text={forumAge(message.creationTime)} x={0} y={4} />
                                    {/* reply_num: an auto size "right" text window, which AIR draws in sub-pixel mode. */}
                                    <SubpixelText
                                        align="right"
                                        background={0x227aad}
                                        color={0xeeeeee}
                                        style={{ position: 'absolute', right: actionsWidth, top: 4 }}
                                        text={'#' + (message.messageIndex + 1)}
                                        textStyle="u_regular"
                                        width={40}
                                    />
                                    <div className="volt-forum__message-actions" style={{ width: actionsWidth }}>
                                        {hideAction && (
                                            <button className="volt-forum__action is-hide" type="button" onClick={() => moderate(message, hideAction)}>
                                                <img alt="" draggable={false} src={hideAction === 'unhide' ? unhideIcon : hideIcon} style={{ left: 4, top: 5 }} />
                                            </button>
                                        )}
                                        {canReport && (
                                            <button className="volt-forum__action is-report" type="button" onClick={() => report(ReportType.MESSAGE, { groupId, threadId, messageId: message.messageId })}>
                                                <img alt="" draggable={false} src={reportIcon} style={{ left: 2, top: 6 }} />
                                            </button>
                                        )}
                                        {canPost && (
                                            <button className="volt-forum__action is-reply" type="button" onClick={() => onReply(subject, quoteOf(message))}>
                                                <img alt="" draggable={false} src={replyIcon} style={{ left: 2, top: 6 }} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="volt-forum__message-body">
                                    <div className="volt-forum__message-author" style={{ background: toCss(panelColor) }} onClick={() => GetUserProfile(message.authorId)}>
                                        <GroupText background={panelColor} overrides={{ bold: true }} text={message.authorName} x={2} y={5} />
                                        <GroupText
                                            background={panelColor}
                                            text={message.authorPostCount + ' ' + LocalizeText('messageboard.messages')}
                                            x={2}
                                            y={23}
                                        />
                                        <div className="volt-forum__message-avatar">
                                            <LayoutAvatarImageView direction={2} figure={message.authorFigure} />
                                        </div>
                                    </div>
                                    <div className="volt-forum__message-text" style={{ background: toCss(textColor) }}>
                                        {blocks.map((block, index) => (
                                            <ForumMessageBlock key={index} background={textColor} block={block} width={textWidth} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </ClassicScrollAreaView>
            </div>
            <div className="volt-forum__footer">
                <ForumButton label={LocalizeText('groupforum.view.back')} width={95} x={10} onClick={onBack} />
                <ForumButton disabled={!canReply} label={LocalizeText('groupforum.view.reply')} right={178} tint="blue" width={95} onClick={() => onReply(subject)} />
                <ForumPager pageCount={pageCount} pageIndex={pageIndex} onPage={setPageIndex} />
            </div>
            {statusText && (
                <div className="volt-forum__status">
                    <GroupText align="center" background={FORUM_SURFACE} overrides={flatText(11)} text={stripTags(statusText)} width={300} x={3} y={3} />
                </div>
            )}
        </>
    );
};
