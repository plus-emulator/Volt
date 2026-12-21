import { GetGroupChatData } from './GetGroupChatData';
import { MessengerFriend } from './MessengerFriend';
import { MessengerGroupType } from './MessengerGroupType';
import { MessengerThreadChat } from './MessengerThreadChat';
import { MessengerThreadChatGroup } from './MessengerThreadChatGroup';

export interface MessengerHistoryEntry {
    senderId: number;
    message: string;
    secondsSinceSent: number;
    extraData: string;
    type: number;
    messageId: string;
}

export class MessengerThread {
    public static MESSAGE_RECEIVED: string = 'MT_MESSAGE_RECEIVED';
    public static THREAD_ID: number = 0;
    private static MAX_CHATS: number = 500;

    private _threadId: number;
    private _participant: MessengerFriend;
    private _groups: MessengerThreadChatGroup[];
    private _lastUpdated: Date;
    private _unreadCount: number;
    private _messageIds: Set<string>;

    constructor(participant: MessengerFriend) {
        this._threadId = ++MessengerThread.THREAD_ID;
        this._participant = participant;
        this._groups = [];
        this._lastUpdated = new Date();
        this._unreadCount = 0;
        this._messageIds = new Set();
    }

    public addMessage(senderId: number, message: string, secondsSinceSent: number = 0, extraData: string = null, type: number = 0, messageId: string = '', confirmationId: number = 0): MessengerThreadChat {
        if (messageId && this._messageIds.has(messageId)) return null;

        const isGroupChat = senderId < 0 && extraData;
        const userId = isGroupChat ? GetGroupChatData(extraData).userId : senderId;

        const group = this.getLastGroup(userId);

        if (!group) return;

        if (isGroupChat) group.type = MessengerGroupType.GROUP_CHAT;

        const chat = new MessengerThreadChat(senderId, message, secondsSinceSent, extraData, type, messageId, confirmationId);

        group.addChat(chat);
        if (messageId) this._messageIds.add(messageId);
        this.pruneChats();

        this._lastUpdated = new Date();

        this._unreadCount++;

        return chat;
    }

    public hasMessage(messageId: string): boolean {
        return !!messageId && this._messageIds.has(messageId);
    }

    public confirmMessage(confirmationId: number, messageId: string): boolean {
        for (const group of this._groups) {
            const chat = group.chats.find((existingChat) => existingChat.confirmationId === confirmationId);

            if (!chat) continue;

            chat.confirm(messageId);
            if (messageId) this._messageIds.add(messageId);

            return true;
        }

        return false;
    }

    // Older messages go above everything already shown and do not count as unread.
    public prependHistory(entries: MessengerHistoryEntry[]): number {
        const groups: MessengerThreadChatGroup[] = [];
        let added = 0;

        for (const entry of entries) {
            if (!entry.messageId || this._messageIds.has(entry.messageId)) continue;

            const isGroupChat = entry.senderId < 0 && entry.extraData;
            const userId = isGroupChat ? GetGroupChatData(entry.extraData).userId : entry.senderId;
            let group = groups[groups.length - 1];

            if (!group || group.userId !== userId) {
                group = new MessengerThreadChatGroup(userId, isGroupChat ? MessengerGroupType.GROUP_CHAT : MessengerGroupType.PRIVATE_CHAT);
                groups.push(group);
            }

            group.addChat(new MessengerThreadChat(entry.senderId, entry.message, entry.secondsSinceSent, entry.extraData, entry.type, entry.messageId));
            this._messageIds.add(entry.messageId);
            added++;
        }

        if (added) this._groups = [...groups, ...this._groups];

        return added;
    }

    public get oldestMessageId(): string {
        for (const group of this._groups) {
            const chat = group.chats.find((existingChat) => existingChat.messageId);

            if (chat) return chat.messageId;
        }

        return '';
    }

    private pruneChats(): void {
        let totalChats = this._groups.reduce((total, current) => total + current.chats.length, 0);

        while (totalChats > MessengerThread.MAX_CHATS) {
            const firstGroup = this._groups[0];

            if (!firstGroup) break;

            if (firstGroup.chats.length) firstGroup.chats.shift();

            if (!firstGroup.chats.length) {
                this._groups.shift();
            }

            totalChats--;
        }
    }

    private getLastGroup(userId: number): MessengerThreadChatGroup {
        let group = this._groups[this._groups.length - 1];

        if (group && group.userId === userId) return group;

        group = new MessengerThreadChatGroup(userId);

        this._groups.push(group);

        return group;
    }

    public setRead(): void {
        this._unreadCount = 0;
    }

    public get threadId(): number {
        return this._threadId;
    }

    public get participant(): MessengerFriend {
        return this._participant;
    }

    public get groups(): MessengerThreadChatGroup[] {
        return this._groups;
    }

    public get lastUpdated(): Date {
        return this._lastUpdated;
    }

    public get unreadCount(): number {
        return this._unreadCount;
    }

    public get unread(): boolean {
        return this._unreadCount > 0;
    }
}
