import { GetRoomEngine } from '@volt/renderer';
import { FC, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChatBubbleMessage, GetConfigurationValue, GetRoomObjectScreenLocation, resolveChatBubbleWidth } from '../../../../api';
import { useChatWidget, useChatWindow, useCinematicCameraState } from '../../../../hooks';
import { useSessionInfo } from '../../../../hooks/session/useSessionInfo';
import { CHAT_FONT_SCALES } from '../chat-input/chatTextSize';
import { ChatWidgetMessageView } from './ChatWidgetMessageView';
import { ChatWidgetWindowView } from './ChatWidgetWindowView';
import { measureChatBubble } from './chatBubbleMetrics';
import { getChatViewerHeight } from './freeFlowChatLayout';
import { ChatSpeakerLocator, getNativeChatCreation, NativeChatScroller } from './nativeChatScroller';

// Users, bots and pets are all room units (category 100), so one lookup serves every speaker.
const locateSpeaker: ChatSpeakerLocator = (chat) => GetRoomObjectScreenLocation(chat.roomId, chat.senderId, chat.senderCategory)?.x ?? null;

const followRoomLocations = (chats: ChatBubbleMessage[]) => {
    for (const chat of chats) {
        const point = chat.elementRef && chat.roomLocation && GetRoomEngine().getRoomLocationScreenPoint(chat.roomId, chat.roomLocation, 1);

        const x = point && Math.round(point.x);

        if (!point || x === chat.location.x) continue;

        chat.left += x - chat.location.x;
        chat.location = { ...chat.location, x };
    }
};

// A frame gap this long means the tab was hidden (no frames at all), not a slow frame.
const CATCH_UP_GAP = 1000;

export const ChatWidgetView: FC<{}> = (props) => {
    const { chatMessages = [], setChatMessages = null, chatSettings = null, getScrollSpeed = 6000, roomId = null } = useChatWidget();
    const { chatFontScale } = useSessionInfo();
    const fontScale = CHAT_FONT_SCALES[chatFontScale];
    const [chatWindowEnabled] = useChatWindow();
    const cinematicCamera = useCinematicCameraState();
    const speechHidden = !!cinematicCamera?.controlled && !cinematicCamera.keepRoomSpeech;
    const elementRef = useRef<HTMLDivElement>(null);
    const chatMessagesRef = useRef(chatMessages);
    const [scroller] = useState(() => new NativeChatScroller(locateSpeaker));
    // Bubbles that mounted or resized since the last frame, with their creation mode.
    const pendingRef = useRef(new Map<ChatBubbleMessage, number>());
    const settingsRef = useRef({ mode: chatSettings.mode, speed: getScrollSpeed, fontScale });

    chatMessagesRef.current = chatMessages;
    settingsRef.current = { mode: chatSettings.mode, speed: getScrollSpeed, fontScale };

    const makeRoom = useCallback((chat: ChatBubbleMessage, creationMode: number, hasNewText = false) => {
        if (hasNewText) scroller.markNewText(chat);

        pendingRef.current.set(chat, creationMode);
    }, [scroller]);

    useEffect(() => {
        scroller.configure(chatSettings.mode, getScrollSpeed, fontScale);
    }, [scroller, chatSettings.mode, getScrollSpeed, fontScale]);

    useLayoutEffect(() => {
        scroller.clear();
    }, [scroller, roomId]);

    useLayoutEffect(() => {
        const resize = () => {
            const element = elementRef.current;
            if (!element) return;
            const configuredHeightPercentage = GetConfigurationValue<number>('chat.viewer.height.percentage', 0.25);
            const newHeight = getChatViewerHeight(document.body.offsetHeight, configuredHeightPercentage);
            element.style.height = `${newHeight}px`;
            element.style.setProperty('--volt-chat-viewer-height', `${newHeight}px`);
            scroller.resize(newHeight, document.body.offsetWidth);
        };
        window.addEventListener('resize', resize);
        resize();
        return () => window.removeEventListener('resize', resize);
    }, [scroller]);

    useEffect(() => {
        let frame = 0;
        let previous = Date.now();
        const placePending = () => {
            const pending = pendingRef.current;
            if (!pending.size) return;
            const entries = [...pending];
            pending.clear();
            // Every read first, then every write: one layout for all of this frame's new bubbles,
            // instead of one forced layout per bubble between the previous bubble's writes.
            for (const [chat] of entries) measureChatBubble(chat);
            const settings = settingsRef.current;
            scroller.configure(settings.mode, settings.speed, settings.fontScale);
            for (const [chat, creationMode] of entries) if (chat.elementRef) scroller.register(chat, creationMode);
        };
        const catchUp = (now: number) => {
            const entries = [...pendingRef.current];
            pendingRef.current.clear();
            for (const [chat] of entries) measureChatBubble(chat);
            const settings = settingsRef.current;
            scroller.configure(settings.mode, settings.speed, settings.fontScale);
            const arrivals = entries
                .filter(([chat]) => chat.elementRef)
                .map(([chat, mode]) => ({ chat, mode, at: (getNativeChatCreation(chat)?.timestamp ?? now) - previous }))
                .sort((a, b) => a.at - b.at);
            return scroller.catchUp(now - previous, arrivals, chatMessagesRef.current);
        };
        const update = () => {
            let removed: number[];
            followRoomLocations(chatMessagesRef.current);
            if (Date.now() - previous > CATCH_UP_GAP) {
                const now = Date.now();
                removed = catchUp(now);
                previous = now;
            } else {
                placePending();
                const now = Date.now();
                // v75 normal core passes one wall-clock delta per ticker frame, without replaying missed frames.
                removed = scroller.advance(now - previous, chatMessagesRef.current);
                previous = now;
            }
            if (removed.length) {
                const ids = new Set(removed);
                setChatMessages((messages) => messages.filter((chat) => !ids.has(chat.id)));
            }
            frame = window.requestAnimationFrame(update);
        };
        frame = window.requestAnimationFrame(update);
        return () => {
            window.cancelAnimationFrame(frame);
            pendingRef.current.clear();
            scroller.clear();
        };
    }, [scroller, setChatMessages]);

    return (
        <div
            ref={elementRef}
            className="volt-chat-viewer absolute flex justify-center items-center w-full top-0 min-h-px z-(--chat-zindex) bg-transparent roundehidden shadow-none pointer-events-none"
            style={speechHidden ? { visibility: 'hidden' } : undefined}
        >
            {!chatWindowEnabled &&
                chatMessages.map((chat) => (
                    <ChatWidgetMessageView
                        key={chat.id}
                        bubbleWidth={resolveChatBubbleWidth(chat.bubbleWidthOverride, chatSettings.weight)}
                        chat={chat}
                        mode={chatSettings.mode}
                        makeRoom={makeRoom}
                        measuredByMakeRoom
                        imageUrl={chat.imageUrl}
                        color={chat.color}
                        formattedText={chat.formattedText}
                    />
                ))}
            {chatWindowEnabled && <ChatWidgetWindowView />}
        </div>
    );
};
