export interface IChatEntry {
    id: number;
    webId: number;
    entityId: number;
    name: string;
    look?: string;
    /** What the speaker wrote. Everything that leaves the client, such as a report, uses this text. */
    message?: string;
    /** The text the history shows instead of `message` once a plugin changed the line. */
    changedMessage?: string;
    /** `message` as plain text, for the hover hint of a changed line. */
    originalText?: string;
    entityType?: number;
    style?: number;
    chatType?: number;
    imageUrl?: string;
    imageScale?: number;
    textSize?: import('../../components/room/widgets/chat-input/chatTextSize').ChatTextSize;
    hideUsername?: boolean;
    speechIndicatorColor?: number;
    color?: string;
    roomId: number;
    timestamp: string;
    type: number;
}
