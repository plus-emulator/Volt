export class MessengerThreadChat {
    public static CHAT: number = 0;
    public static ROOM_INVITE: number = 1;
    public static STATUS_NOTIFICATION: number = 2;
    public static SECURITY_NOTIFICATION: number = 3;
    public static HABBICON: number = 4;
    private static CHAT_ID: number = 0;

    private _id: number;
    private _type: number;
    private _senderId: number;
    private _message: string;
    private _secondsSinceSent: number;
    private _extraData: string;
    private _date: Date;
    private _messageId: string;
    private _confirmationId: number;

    constructor(senderId: number, message: string, secondsSinceSent: number = 0, extraData: string = null, type: number = 0, messageId: string = '', confirmationId: number = 0) {
        this._id = ++MessengerThreadChat.CHAT_ID;
        this._type = type;
        this._senderId = senderId;
        this._message = message;
        this._secondsSinceSent = secondsSinceSent;
        this._extraData = extraData;
        this._date = new Date();
        this._messageId = messageId;
        this._confirmationId = confirmationId;
    }

    public get id(): number {
        return this._id;
    }

    public get type(): number {
        return this._type;
    }

    public get senderId(): number {
        return this._senderId;
    }

    public get message(): string {
        return this._message;
    }

    public get secondsSinceSent(): number {
        return this._secondsSinceSent;
    }

    public get extraData(): string {
        return this._extraData;
    }

    public get offlineDelivered(): boolean {
        return this._type === MessengerThreadChat.CHAT && this._extraData === 'offline';
    }

    public get messageId(): string {
        return this._messageId;
    }

    public get confirmationId(): number {
        return this._confirmationId;
    }

    public confirm(messageId: string): void {
        this._messageId = messageId;
        this._confirmationId = 0;
    }

    public get date(): Date {
        return this._date;
    }
}
