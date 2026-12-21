import {
    AuthenticatedEvent,
    ConsoleMessageHistoryEvent,
    ConsoleTypingComposer,
    FriendIsTypingEvent,
    FriendListUpdateEvent,
    GetMessengerHistoryComposer,
    GetSessionDataManager,
    InstantMessageErrorEvent,
    NewConsoleMessageEvent,
    NewConsoleMessageParser,
    RoomInviteErrorEvent,
    RoomInviteEvent,
    SendHabbiconComposer,
    SendMessageComposer as SendMessageComposerPacket
} from '@volt/renderer';
import { useCallback, useMemo, useRef, useState } from 'react';
import { registerSharedHook, useSharedHook } from '@/state/useSharedHook';
import {
    CloneObject,
    LocalizeText,
    MessengerIconState,
    MessengerThread,
    MessengerThreadChat,
    NotificationAlertType,
    PlaySound,
    SendMessageComposer,
    SoundNames
} from '../../api';
import { useMessageEvent } from '../events';
import { useNotification } from '../notification';
import { useFriends } from './useFriends';

// The same history cursor is not asked for again within this time.
const HISTORY_REQUEST_COOLDOWN_MS = 4000;

const useMessengerState = () => {
    const [messageThreads, setMessageThreads] = useState<MessengerThread[]>([]);
    const [activeThreadId, updateActiveThreadId] = useState<number>(-1);
    const [hiddenThreadIds, setHiddenThreadIds] = useState<number[]>([]);
    const { getFriend = null } = useFriends();
    const { simpleAlert = null } = useNotification();

    const [typingUserIds, setTypingUserIds] = useState<number[]>([]);
    const typingTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
    const confirmationIdRef = useRef(0);
    const historyRequestsRef = useRef(new Map<number, { cursor: string; at: number }>());
    const historyCompleteRef = useRef(new Set<number>());
    const hiddenThreadIdsRef = useRef(hiddenThreadIds);

    const messageThreadsRef = useRef(messageThreads);
    const activeThreadIdRef = useRef(-1);
    const moderationShown = useRef(false);
    // Native widgets retain this construction flag until the conversation is rebuilt.
    const visualizationThreadIdRef = useRef(-1);
    const offlinePlaceholderMessagesRef = useRef(new WeakSet<MessengerThreadChat>());
    const getOfflinePlaceholder = useCallback((chat: MessengerThreadChat) => offlinePlaceholderMessagesRef.current.has(chat), []);

    const publishThreads = useCallback((threads: MessengerThread[]) => {
        messageThreadsRef.current = threads;
        setMessageThreads(threads);
    }, []);

    const publishHiddenThreads = (ids: number[]) => {
        hiddenThreadIdsRef.current = ids;
        setHiddenThreadIds(ids);
    };

    const requestHistory = useCallback((threadId: number) => {
        const thread = messageThreadsRef.current.find((existing) => existing.threadId === threadId);
        const participantId = thread?.participant?.id ?? 0;
        if (participantId <= 0 || historyCompleteRef.current.has(participantId)) return;
        const cursor = thread.oldestMessageId;
        const previous = historyRequestsRef.current.get(participantId);
        const now = Date.now();
        if (previous && previous.cursor === cursor && now - previous.at < HISTORY_REQUEST_COOLDOWN_MS) return;
        historyRequestsRef.current.set(participantId, { cursor, at: now });
        SendMessageComposer(new GetMessengerHistoryComposer(participantId, cursor));
    }, []);

    const setActiveThreadId = useCallback((threadId: number, rebuildVisualization = true) => {
        if (threadId > 0 && (rebuildVisualization || visualizationThreadIdRef.current !== threadId)) {
            visualizationThreadIdRef.current = threadId;
            // Retained/history messages are backfilled, not constructed as live outgoing widgets.
            offlinePlaceholderMessagesRef.current = new WeakSet<MessengerThreadChat>();
        }
        activeThreadIdRef.current = threadId;
        updateActiveThreadId(threadId);
        const current = messageThreadsRef.current.find((thread) => thread.threadId === threadId);
        if (!current) return;
        const thread = CloneObject(current);
        thread.setRead();
        publishThreads(messageThreadsRef.current.map((existing) => existing.threadId === threadId ? thread : existing));
        requestHistory(threadId);
    }, [publishThreads, requestHistory]);

    const visibleThreads = useMemo(() => messageThreads.filter((thread) => hiddenThreadIds.indexOf(thread.threadId) === -1), [messageThreads, hiddenThreadIds]);
    const activeThread = useMemo(
        () => activeThreadId > 0 && visibleThreads.find((thread) => thread.threadId === activeThreadId || null),
        [activeThreadId, visibleThreads]
    );

    const getMessageThread = (userId: number) => {
        let thread = messageThreadsRef.current.find((thread) => thread.participant && thread.participant.id === userId);

        if (!thread) {
            const friend = getFriend(userId);

            if (!friend) return null;

            thread = new MessengerThread(friend);

            if (!moderationShown.current) {
                thread.addMessage(null, LocalizeText('messenger.moderationinfo'), 0, null, MessengerThreadChat.SECURITY_NOTIFICATION);
                moderationShown.current = true;
            }
            if (!friend.online) thread.addMessage(null, LocalizeText('messenger.notification.persisted_messages'), 0, null, MessengerThreadChat.SECURITY_NOTIFICATION);

            thread.setRead();

            publishThreads([...messageThreadsRef.current, thread]);
        } else {
            if (hiddenThreadIdsRef.current.includes(thread.threadId)) publishHiddenThreads(hiddenThreadIdsRef.current.filter((id) => id !== thread.threadId));
        }

        return thread;
    };

    const closeThread = (threadId: number) => {
        if (!hiddenThreadIdsRef.current.includes(threadId)) publishHiddenThreads([...hiddenThreadIdsRef.current, threadId]);
        if (activeThreadIdRef.current === threadId) {
            const first = messageThreadsRef.current.find((thread) => !hiddenThreadIdsRef.current.includes(thread.threadId));
            setActiveThreadId(first?.threadId ?? -1);
        }
    };

    const appendChat = (
        thread: MessengerThread,
        senderId: number,
        messageText: string,
        secondsSinceSent = 0,
        extraData: string = null,
        messageType = MessengerThreadChat.CHAT,
        messageId = '',
        confirmationId = 0
    ) => {
        if (!thread || !messageText?.length) return;
        const ownMessage = senderId === GetSessionDataManager().userId;
        const current = messageThreadsRef.current.find((existing) => existing.threadId === thread.threadId);
        if (!current) return;
        const next = CloneObject(current);
        const previousMessages = ownMessage ? next.groups.flatMap((group) => group.chats) : [];
        const firstOwnMessage = ownMessage && (previousMessages.length === 0 || (previousMessages.length === 1 && previousMessages[0].type === MessengerThreadChat.SECURITY_NOTIFICATION));
        const isNotification = messageType === MessengerThreadChat.ROOM_INVITE || messageType === MessengerThreadChat.STATUS_NOTIFICATION || messageType === MessengerThreadChat.SECURITY_NOTIFICATION;
        const displayText = ownMessage && messageType === MessengerThreadChat.CHAT && messageText.startsWith('${') ? ` ${messageText}` : messageText;
        // MessengerThread owns mutable groups: append once in the action, never in a React updater.
        const chat = next.addMessage(isNotification ? null : senderId, displayText, secondsSinceSent, extraData, messageType, messageId, confirmationId);
        if (!chat && messageId) return;
        if (chat && ownMessage && visualizationThreadIdRef.current === next.threadId && !next.participant.online && (next.participant.persistedMessageUser || next.participant.pocketHabboUser)) offlinePlaceholderMessagesRef.current.add(chat);
        if (activeThreadIdRef.current === next.threadId) next.setRead();
        publishThreads(messageThreadsRef.current.map((existing) => existing.threadId === next.threadId ? next : existing));
        if (firstOwnMessage) PlaySound(SoundNames.MESSENGER_NEW_THREAD);
        if (!ownMessage && activeThreadIdRef.current < 0 && (messageType === MessengerThreadChat.CHAT || messageType === MessengerThreadChat.HABBICON || messageType === MessengerThreadChat.ROOM_INVITE)) PlaySound(SoundNames.MESSENGER_MESSAGE_RECEIVED);
    };

    // Own messages show at once and are confirmed when the server sends them back with their id.
    const sendMessage = (
        thread: MessengerThread,
        senderId: number,
        messageText: string,
        secondsSinceSent = 0,
        extraData: string = null,
        messageType = MessengerThreadChat.CHAT
    ) => {
        if (!thread || !messageText?.length) return;
        const ownChat = senderId === GetSessionDataManager().userId && messageType === MessengerThreadChat.CHAT;
        if (!ownChat) return appendChat(thread, senderId, messageText, secondsSinceSent, extraData, messageType);
        if (messageText.length > 120) return;
        const confirmationId = ++confirmationIdRef.current;
        SendMessageComposer(new SendMessageComposerPacket(thread.participant.id, messageText, confirmationId));
        appendChat(thread, senderId, messageText, 0, null, MessengerThreadChat.CHAT, '', confirmationId);
    };

    const sendHabbiconMessage = (thread: MessengerThread, id: number) => {
        if (!thread || id <= 0) return;
        const confirmationId = ++confirmationIdRef.current;
        SendMessageComposer(new SendHabbiconComposer(thread.participant.id, id, confirmationId));
        appendChat(thread, GetSessionDataManager().userId, String(id), 0, null, MessengerThreadChat.HABBICON, '', confirmationId);
    };

    useMessageEvent<AuthenticatedEvent>(AuthenticatedEvent, () => {
        historyRequestsRef.current.clear();
        historyCompleteRef.current.clear();
    });

    const sendTypingStatus = (peerId: number, isTyping: boolean) => {
        if (!peerId || peerId <= 0) return;

        SendMessageComposer(new ConsoleTypingComposer(peerId, isTyping));
    };

    useMessageEvent<NewConsoleMessageEvent>(NewConsoleMessageEvent, (event) => {
        const parser = event.getParser();
        const thread = getMessageThread(parser.chatId);

        if (!thread) return;

        // Group chats carry a negative chat id; the real sender travels in senderId/senderName/senderFigure.
        const isGroupChat = parser.chatId < 0;
        const groupChatData = isGroupChat ? `${ parser.senderName }/${ parser.senderFigure }/${ parser.senderId }` : null;
        const isHabbicon = parser.messageType === NewConsoleMessageParser.CONTENT_HABBICON;

        if (parser.confirmationId > 0 && parser.senderId === GetSessionDataManager().userId) {
            const current = messageThreadsRef.current.find((existing) => existing.threadId === thread.threadId);
            const next = current && CloneObject(current);
            if (next?.confirmMessage(parser.confirmationId, parser.messageId)) {
                publishThreads(messageThreadsRef.current.map((existing) => existing.threadId === next.threadId ? next : existing));
                return;
            }
        }

        appendChat(thread, isGroupChat ? parser.chatId : parser.senderId, isHabbicon ? String(parser.habbiconId) : parser.messageText, parser.secondsSinceSent, groupChatData, isHabbicon ? MessengerThreadChat.HABBICON : MessengerThreadChat.CHAT, parser.messageId);
    });

    useMessageEvent<ConsoleMessageHistoryEvent>(ConsoleMessageHistoryEvent, (event) => {
        const parser = event.getParser();
        const current = messageThreadsRef.current.find((thread) => thread.participant?.id === parser.chatId);
        if (!current) return;
        if (!parser.messages.length) {
            historyCompleteRef.current.add(parser.chatId);
            return;
        }
        const isGroupChat = parser.chatId < 0;
        const next = CloneObject(current);
        const added = next.prependHistory(parser.messages.map((message) => {
            const isHabbicon = message.messageType === NewConsoleMessageParser.CONTENT_HABBICON;
            return {
                senderId: isGroupChat ? parser.chatId : message.senderId,
                message: isHabbicon ? String(message.habbiconId) : message.messageText,
                secondsSinceSent: message.secondsSinceSent,
                extraData: isGroupChat ? `${ message.senderName }/${ message.senderFigure }/${ message.senderId }` : null,
                type: isHabbicon ? MessengerThreadChat.HABBICON : MessengerThreadChat.CHAT,
                messageId: message.messageId
            };
        }));
        if (added) publishThreads(messageThreadsRef.current.map((thread) => thread.threadId === next.threadId ? next : thread));
    });

    useMessageEvent<FriendListUpdateEvent>(FriendListUpdateEvent, (event) => {
        const parser = event.getParser();

        if (!parser.updatedFriends.length) return;

        const next = [...messageThreadsRef.current];
        let changed = false;
        for (const updatedFriend of parser.updatedFriends) {
            const index = next.findIndex((thread) => thread.participant?.id === updatedFriend.id);
            if (index === -1) continue;
            const thread = CloneObject(next[index]);
            const wasOnline = thread.participant.online;
            thread.participant.online = updatedFriend.online;
            if (wasOnline !== updatedFriend.online) {
                thread.addMessage(null, LocalizeText(updatedFriend.online ? 'messenger.notification.online' : 'messenger.notification.offline'), 0, null, MessengerThreadChat.STATUS_NOTIFICATION);
                if (activeThreadIdRef.current === thread.threadId) thread.setRead();
            }
            next[index] = thread;
            changed = true;
        }
        if (changed) publishThreads(next);
    });

    useMessageEvent<RoomInviteEvent>(RoomInviteEvent, (event) => {
        const parser = event.getParser();
        const thread = getMessageThread(parser.senderId);

        if (!thread) return;

        appendChat(thread, parser.senderId, parser.messageText, 0, null, MessengerThreadChat.ROOM_INVITE);
    });

    useMessageEvent<RoomInviteErrorEvent>(RoomInviteErrorEvent, (event) => {
        const parser = event.getParser();

        simpleAlert(
            `Received room invite error: ${parser.errorCode},recipients: ${parser.failedRecipients.join(',')}`,
            NotificationAlertType.DEFAULT,
            null,
            null,
            LocalizeText('friendlist.alert.title')
        );
    });

    useMessageEvent<FriendIsTypingEvent>(FriendIsTypingEvent, (event) => {
        const parser = event.getParser();
        const senderId = parser.senderId;

        if (senderId <= 0) return;

        const timers = typingTimersRef.current;
        const existing = timers.get(senderId);

        if (existing) {
            clearTimeout(existing);
            timers.delete(senderId);
        }

        if (parser.isTyping) {
            setTypingUserIds((prev) => (prev.indexOf(senderId) >= 0 ? prev : [...prev, senderId]));

            timers.set(
                senderId,
                setTimeout(() => {
                    typingTimersRef.current.delete(senderId);
                    setTypingUserIds((prev) => prev.filter((id) => id !== senderId));
                }, 6000)
            );
        } else {
            setTypingUserIds((prev) => prev.filter((id) => id !== senderId));
        }
    });

    useMessageEvent<InstantMessageErrorEvent>(InstantMessageErrorEvent, (event) => {
        const parser = event.getParser();
        const keys: Record<number, string> = { 3: 'receivermuted', 4: 'sendermuted', 5: 'offline', 6: 'notfriend', 7: 'busy', 8: 'receiverhasnochat', 9: 'senderhasnochat', 10: 'offline_failed', 11: 'not_group_member', 12: 'not_group_admin', 13: 'sender_im_unavailable', 14: 'recipient_im_unavailable' };
        const key = keys[parser.errorCode];
        if (!key) return;
        const thread = getMessageThread(parser.userId);
        if (!thread) return;
        const text = LocalizeText(`messenger.error.${key}`);
        appendChat(thread, null, parser.message?.length ? `${text}: ${parser.message}` : text, 0, null, MessengerThreadChat.SECURITY_NOTIFICATION);
    });

    const iconState = useMemo(() => {
        if (visibleThreads.some((thread) => thread.unreadCount > 0)) return MessengerIconState.UNREAD;
        return visibleThreads.length ? MessengerIconState.SHOW : MessengerIconState.HIDDEN;
    }, [visibleThreads]);

    return {
        messageThreads,
        activeThread,
        iconState,
        visibleThreads,
        getMessageThread,
        setActiveThreadId,
        closeThread,
        sendMessage,
        requestHistory,
        getOfflinePlaceholder,
        sendHabbiconMessage,
        typingUserIds,
        sendTypingStatus
    };
};

export const useMessenger = () => useSharedHook(useMessengerState);

registerSharedHook(useMessengerState);
