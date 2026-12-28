import { GetRoomEngine, RoomObjectCategory, RoomObjectType } from '@volt/renderer';
import { FC, PointerEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChatMessageTypeEnum, CreateLinkEvent, GetConfigurationValue, LocalizeText, localizeWithFallback, RoomWidgetUpdateChatInputContentEvent } from '../../../../api';
import { IsTouchLayout, useVoltLayout } from '../../../../api/touch/VoltLayout';
import { Text } from '../../../../common';
import { useChatHelpButton, useChatInputWidget, useCinematicCameraState, useClientAccessLists, useRoom, useSessionInfo, useUiEvent, useUserDataSnapshot } from '../../../../hooks';
import { clearChatField, publishChatField, useChatFieldAria } from '../../../../plugins/chatField';
import { PluginScreenPartsView } from '../../../../plugins/PluginSlots';
import { usePlaceElement } from '../../../../shell/namedPlaces';
import { ChatInputHabbiconSelectorView } from './ChatInputHabbiconSelectorView';
import { ChatInputStyleSelectorView } from './ChatInputStyleSelectorView';
import { ChatInputTouchPeopleView, TouchChatPerson } from './ChatInputTouchPeopleView';
import { ChatStyleDefinition, getChatStyleLibrary, getSelectableChatStyleIds } from './chatStyles';

const PEOPLE_REFRESH_MS = 1500;

type TouchChatMode = 'say' | 'shout' | 'whisper';

const NEXT_TOUCH_CHAT_MODE: Record<TouchChatMode, TouchChatMode> = { say: 'shout', shout: 'whisper', whisper: 'say' };

const TOUCH_CHAT_MODE_LABELS: Record<TouchChatMode, [string, string]> = {
    say: ['widgets.chatinput.button.say', 'Say'],
    shout: ['widgets.chatinput.button.shout', 'Shout'],
    whisper: ['widgets.chatinput.button.whisper', 'Whisper']
};

const keepChatFocus = (event: PointerEvent) => event.preventDefault();

export const ChatInputView: FC<{}> = (props) => {
    const [chatValue, setChatValue] = useState<string>('');
    const portalTarget = usePlaceElement('toolbar.chat-field');
    const { chatStyleId = 0, updateChatStyleId = null } = useSessionInfo();
    const {
        selectedUsername = '',
        floodBlocked = false,
        floodBlockedSeconds = 0,
        setIsTyping = null,
        setIsIdle = null,
        sendChat = null
    } = useChatInputWidget();
    const { roomSession = null } = useRoom();
    const cinematicCamera = useCinematicCameraState();
    const chatLockedByCamera = !!cinematicCamera?.controlled && !cinematicCamera.chatEnabled;
    const { chatStyleIds, purchasableChatStyleIds } = useClientAccessLists();
    const { clubLevel = 0, isAmbassador = false, securityLevel = 0 } = useUserDataSnapshot();
    const selectableChatStyleIds = useMemo(() => getSelectableChatStyleIds(
        getChatStyleLibrary(GetConfigurationValue<ChatStyleDefinition[]>('chat.styles', [])),
        chatStyleIds,
        GetConfigurationValue<string>('disabled.custom.chat.styles', ''),
        { hasClub: clubLevel > 0, isAmbassador, hasSecurity: securityLevel >= 4, purchasableStyleIds: purchasableChatStyleIds }
    ), [ chatStyleIds, purchasableChatStyleIds, clubLevel, isAmbassador, securityLevel ]);
    const inputRef = useRef<HTMLInputElement>(null);
    const { isHelpButtonVisible, hoverRegionProps, helpButtonProps } = useChatHelpButton();
    const layout = useVoltLayout();
    const isTouch = IsTouchLayout(layout);
    const [touchMode, setTouchMode] = useState<TouchChatMode>('say');
    const [whisperTarget, setWhisperTarget] = useState('');
    const [people, setPeople] = useState<readonly TouchChatPerson[]>([]);
    const [isFocused, setIsFocused] = useState(false);
    const [caretRequest, setCaretRequest] = useState(0);
    const comboboxProps = useChatFieldAria();

    const chatModeIdWhisper = useMemo(() => LocalizeText('widgets.chatinput.mode.whisper', null, null, true), []);
    const chatModeIdShout = useMemo(() => LocalizeText('widgets.chatinput.mode.shout', null, null, true), []);
    const chatModeIdSpeak = useMemo(() => LocalizeText('widgets.chatinput.mode.speak', null, null, true), []);
    const maxChatLength = useMemo(() => GetConfigurationValue<number>('chat.input.maxlength', 200), []);

    const anotherInputHasFocus = useCallback(() => {
        const activeElement = document.activeElement;

        if (!activeElement) return false;

        if (inputRef && inputRef.current === activeElement) return false;

        if (!(activeElement instanceof HTMLInputElement) && !(activeElement instanceof HTMLTextAreaElement)) return false;

        return true;
    }, [inputRef]);

    const setInputFocus = useCallback(() => {
        inputRef.current.focus();

        inputRef.current.setSelectionRange(inputRef.current.value.length * 2, inputRef.current.value.length * 2);
    }, [inputRef]);

    const checkSpecialKeywordForInput = useCallback(() => {
        setChatValue((prevValue) => {
            if (prevValue !== chatModeIdWhisper || !selectedUsername.length) return prevValue;

            return `${prevValue} ${selectedUsername}`;
        });
    }, [selectedUsername, chatModeIdWhisper]);

    const sendChatValue = useCallback(
        (value: string, shiftKey: boolean = false, keepWhisperPrefix: boolean = true) => {
            if (!value || value === '') return;

            let chatType = shiftKey ? ChatMessageTypeEnum.CHAT_SHOUT : ChatMessageTypeEnum.CHAT_DEFAULT;
            let text = value;

            const parts = text.split(' ');

            let recipientName = '';
            let append = '';

            switch (parts[0]) {
                case chatModeIdWhisper:
                    chatType = ChatMessageTypeEnum.CHAT_WHISPER;
                    recipientName = parts[1];
                    append = chatModeIdWhisper + ' ' + recipientName + ' ';

                    parts.shift();
                    parts.shift();
                    break;
                case chatModeIdShout:
                    chatType = ChatMessageTypeEnum.CHAT_SHOUT;

                    parts.shift();
                    break;
                case chatModeIdSpeak:
                    chatType = ChatMessageTypeEnum.CHAT_DEFAULT;

                    parts.shift();
                    break;
            }

            text = parts.join(' ');

            setIsTyping(false);
            setIsIdle(false);

            if (text.length <= maxChatLength) {
                if (/%CC%/g.test(encodeURIComponent(text))) {
                    setChatValue('');
                } else {
                    setChatValue('');
                    sendChat(text, chatType, recipientName, chatStyleId);
                }
            }

            setChatValue(keepWhisperPrefix ? append : '');
        },
        [chatModeIdWhisper, chatModeIdShout, chatModeIdSpeak, maxChatLength, chatStyleId, setIsTyping, setIsIdle, sendChat]
    );

    const sendTouchChatValue = useCallback(
        (value: string) => {
            if (!value || !value.trim().length) return;

            if (touchMode === 'whisper') {
                if (whisperTarget) sendChatValue(`${chatModeIdWhisper} ${whisperTarget} ${value}`, false, false);
                return;
            }

            sendChatValue(value, touchMode === 'shout');
        },
        [touchMode, whisperTarget, chatModeIdWhisper, sendChatValue]
    );

    const updateChatInput = useCallback(
        (value: string) => {
            if (!value || !value.length) {
                setIsTyping(false);
            } else {
                setIsTyping(true);
                setIsIdle(true);
            }

            setChatValue(value);
        },
        [setIsTyping, setIsIdle]
    );

    const setTextFromPlugin = useCallback(
        (text: string) => {
            updateChatInput(text.slice(0, maxChatLength));
            setCaretRequest((request) => request + 1);
        },
        [updateChatInput, maxChatLength]
    );

    const showTouchChat = () => {
        document.documentElement.dataset.voltChatOpen = 'true';
    };

    const openTouchChat = () => {
        showTouchChat();
        inputRef.current?.focus({ preventScroll: true });
    };

    const closeTouchChat = useCallback(() => {
        delete document.documentElement.dataset.voltChatOpen;
        inputRef.current?.blur();
        setIsTyping(false);
    }, [setIsTyping]);

    useEffect(() => {
        if (!isTouch || !roomSession) return;

        const closeOutside = (event: Event) => {
            if (!document.documentElement.dataset.voltChatOpen || !(event.target instanceof Element)) return;

            if (!event.target.closest('.volt-touch-chat, .swf-chat-style-menu, .habbicon-selector-popover')) closeTouchChat();
        };

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key !== 'Escape' || event.defaultPrevented || !document.documentElement.dataset.voltChatOpen) return;
            if (document.querySelector('.swf-chat-style-menu, .habbicon-selector-popover')) return;

            closeTouchChat();
        };

        const windows = document.getElementById('draggable-windows-container');
        const windowObserver = new MutationObserver((changes) => {
            if (!document.documentElement.dataset.voltChatOpen) return;

            if (changes.some(({ addedNodes }) => Array.from(addedNodes).some((node) => node instanceof Element && node.matches('.draggable-window')))) {
                closeTouchChat();
            }
        });

        if (windows) windowObserver.observe(windows, { childList: true });
        document.addEventListener('pointerdown', closeOutside, true);
        document.addEventListener('focusin', closeOutside, true);
        document.addEventListener('keydown', closeOnEscape);

        return () => {
            windowObserver.disconnect();
            document.removeEventListener('pointerdown', closeOutside, true);
            document.removeEventListener('focusin', closeOutside, true);
            document.removeEventListener('keydown', closeOnEscape);
            delete document.documentElement.dataset.voltChatOpen;
        };
    }, [isTouch, roomSession, closeTouchChat]);

    const onKeyDownEvent = useCallback(
        (event: KeyboardEvent) => {
            if (event.defaultPrevented || floodBlocked || !inputRef.current || anotherInputHasFocus()) return;

            if (isTouch && document.activeElement !== inputRef.current) return;
            if (document.activeElement !== inputRef.current) setInputFocus();

            const value = (event.target as HTMLInputElement).value;

            switch (event.key) {
                case ' ':
                case 'Space':
                    checkSpecialKeywordForInput();
                    return;
                case 'NumpadEnter':
                case 'Enter':
                    if (isTouch) {
                        if (event.isComposing || event.keyCode === 229) return;
                        event.preventDefault();
                        sendTouchChatValue(value);
                    } else sendChatValue(value, event.shiftKey);
                    return;
                case 'Backspace':
                    if (value) {
                        const parts = value.split(' ');

                        if (parts[0] === chatModeIdWhisper && parts.length === 3 && parts[2] === '') {
                            setChatValue('');
                        }
                    }
                    return;
            }
        },
        [floodBlocked, inputRef, chatModeIdWhisper, isTouch, anotherInputHasFocus, setInputFocus, checkSpecialKeywordForInput, sendChatValue, sendTouchChatValue]
    );

    useUiEvent<RoomWidgetUpdateChatInputContentEvent>(RoomWidgetUpdateChatInputContentEvent.CHAT_INPUT_CONTENT, (event) => {
        switch (event.chatMode) {
            case RoomWidgetUpdateChatInputContentEvent.FOCUS:
                if (isTouch && roomSession && !roomSession.isSpectator) openTouchChat();
                return;
            case RoomWidgetUpdateChatInputContentEvent.TEXT:
                setChatValue(event.userName);
                if (isTouch) openTouchChat();
                else inputRef.current?.focus();
                return;
            case RoomWidgetUpdateChatInputContentEvent.WHISPER: {
                if (isTouch) {
                    setTouchMode('whisper');
                    setWhisperTarget(event.userName);
                    openTouchChat();
                    return;
                }

                setChatValue(`${chatModeIdWhisper} ${event.userName} `);
                return;
            }
            case RoomWidgetUpdateChatInputContentEvent.SHOUT:
                return;
        }
    });


    useEffect(() => {
        document.body.addEventListener('keydown', onKeyDownEvent);

        return () => {
            document.body.removeEventListener('keydown', onKeyDownEvent);
        };
    }, [onKeyDownEvent]);

    useEffect(() => {
        if (!inputRef.current?.parentElement) return;

        inputRef.current.parentElement.dataset.value = chatValue;
    }, [chatValue]);

    const hasField = !!roomSession && !roomSession.isSpectator && !!portalTarget && !floodBlocked;

    useEffect(() => {
        if (!hasField) setIsFocused(false);
    }, [hasField]);

    useEffect(() => {
        publishChatField(hasField ? inputRef.current : null, chatValue, isFocused, setTextFromPlugin);
    }, [hasField, isTouch, portalTarget, chatValue, isFocused, setTextFromPlugin]);

    useEffect(() => clearChatField, []);

    useLayoutEffect(() => {
        const input = inputRef.current;

        if (caretRequest && input) input.setSelectionRange(input.value.length, input.value.length);
    }, [caretRequest]);

    useEffect(() => {
        if (isTouch) return;

        setTouchMode('say');
        setWhisperTarget('');
    }, [isTouch]);

    useEffect(() => {
        if (!isTouch || !roomSession) return;

        const readPeople = () => {
            const engine = GetRoomEngine();
            const own = engine.getRoomObject(roomSession.roomId, roomSession.ownRoomIndex, RoomObjectCategory.UNIT)?.getLocation();
            const distance = (roomIndex: number) => {
                const location = engine.getRoomObject(roomSession.roomId, roomIndex, RoomObjectCategory.UNIT)?.getLocation();

                return own && location ? Math.max(Math.abs(location.x - own.x), Math.abs(location.y - own.y)) : Number.MAX_SAFE_INTEGER;
            };

            const next = (roomSession.userDataManager?.getRoomUserListSnapshot() ?? [])
                .filter((user) => user.type === RoomObjectType.USER && user.roomIndex !== roomSession.ownRoomIndex)
                .map((user) => ({ name: user.name, figure: user.figure, distance: distance(user.roomIndex) }))
                .sort((a, b) => a.distance - b.distance)
                .map(({ name, figure }) => ({ name, figure }));

            setPeople((previous) =>
                previous.length === next.length && previous.every((person, i) => person.name === next[i].name && person.figure === next[i].figure) ? previous : next
            );
        };

        readPeople();

        const interval = window.setInterval(readPeople, PEOPLE_REFRESH_MS);

        return () => window.clearInterval(interval);
    }, [isTouch, roomSession]);

    if (!roomSession || roomSession.isSpectator || !portalTarget || chatLockedByCamera) return null;

    if (isTouch) {
        const needsTarget = touchMode === 'whisper' && !whisperTarget;
        const canSend = !floodBlocked && !needsTarget && !!chatValue.trim();
        const placeholder =
            touchMode === 'shout'
                ? localizeWithFallback('widgets.chatinput.shout.placeholder', 'Shout something')
                : touchMode === 'whisper'
                  ? whisperTarget
                      ? localizeWithFallback('widgets.chatinput.whisper.placeholder', `To ${whisperTarget}`, ['name'], [whisperTarget])
                      : localizeWithFallback('widgets.chatinput.whisper.pick', 'Pick someone above')
                  : LocalizeText('widgets.chatinput.default');

        return createPortal(
            <div className="volt-touch-chat" data-chat-mode={touchMode}>
                {touchMode === 'whisper' && <ChatInputTouchPeopleView people={people} whisperTarget={whisperTarget} selectWhisperTarget={setWhisperTarget} />}
                <div className="volt-touch-chat-bar" data-volt-part="chat-field">
                    <PluginScreenPartsView place="chat-field" />
                    <button
                        className="volt-touch-chat-mode"
                        type="button"
                        onPointerDown={keepChatFocus}
                        onClick={() => setTouchMode(NEXT_TOUCH_CHAT_MODE[touchMode])}
                    >
                        {localizeWithFallback(...TOUCH_CHAT_MODE_LABELS[touchMode])}
                    </button>
                    <ChatInputStyleSelectorView chatStyleId={chatStyleId} chatStyleIds={selectableChatStyleIds} selectChatStyleId={updateChatStyleId} />
                    {!floodBlocked && (
                        <div className="volt-touch-chat-field">
                            <input
                                ref={inputRef}
                                autoComplete="off"
                                className="volt-touch-chat-input"
                                aria-label={placeholder}
                                enterKeyHint="send"
                                maxLength={maxChatLength}
                                placeholder={placeholder}
                                type="text"
                                value={chatValue}
                                {...comboboxProps}
                                onBlur={() => setIsFocused(false)}
                                onChange={(event) => updateChatInput(event.target.value)}
                                onFocus={() => {
                                    setIsFocused(true);
                                    showTouchChat();
                                }}
                            />
                        </div>
                    )}
                    {floodBlocked && (
                        <div className="volt-touch-chat-field volt-touch-chat-flood">
                            {LocalizeText('chat.input.alert.flood', ['time'], [floodBlockedSeconds.toString()])}
                        </div>
                    )}
                    <ChatInputHabbiconSelectorView />
                    <button
                        className="volt-touch-chat-send"
                        disabled={!canSend}
                        type="button"
                        onPointerDown={keepChatFocus}
                        onClick={() => sendTouchChatValue(chatValue)}
                    >
                        {localizeWithFallback('widgets.chatinput.button.send', 'Send')}
                    </button>
                </div>
            </div>,
            portalTarget
        );
    }

    return createPortal(
        // justify-start, not between: the style trigger overlaps the bubble's pointed
        // left cap via a negative margin. With justify-between, hiding an optional
        // trailing button (habbicons disabled) redistributes the slack between the
        // trigger and the bubble, exposing the cap and opening a gap.
        <div className="volt-chat-input-container swf-chat-input relative flex w-full items-center justify-start overflow-visible" data-volt-part="chat-field">
            <PluginScreenPartsView place="chat-field" />
            <ChatInputStyleSelectorView chatStyleId={chatStyleId} chatStyleIds={selectableChatStyleIds} selectChatStyleId={updateChatStyleId} />
            {!floodBlocked && (
                <div className="flex-1 items-center input-sizer swf-chat-input-sizer" {...hoverRegionProps}>
                    <input
                        ref={inputRef}
                        aria-label={LocalizeText('widgets.chatinput.default')}
                        className="swf-chat-input-field w-full border-none bg-transparent"
                        maxLength={maxChatLength}
                        placeholder={LocalizeText('widgets.chatinput.default')}
                        type="text"
                        value={chatValue}
                        {...comboboxProps}
                        onBlur={() => setIsFocused(false)}
                        onChange={(event) => updateChatInput(event.target.value)}
                        onFocus={() => setIsFocused(true)}
                        onMouseDown={(event) => setInputFocus()}
                    />
                </div>
            )}
            {floodBlocked && (
                <div className="swf-chat-flood flex min-w-0 flex-1 items-center" {...hoverRegionProps}>
                    <Text variant="danger" className="w-full truncate whitespace-nowrap text-[0.8rem] font-bold leading-none">
                        {LocalizeText('chat.input.alert.flood', ['time'], [floodBlockedSeconds.toString()])}
                    </Text>
                </div>
            )}
            {/* AIR builds `helpbutton` hidden and shows it only while the bubble or the button is hovered. */}
            {isHelpButtonVisible && (
                <button
                    aria-label={LocalizeText('chat.input.help')}
                    className="swf-chat-help-button"
                    type="button"
                    onClick={() => CreateLinkEvent('habbopages/chat/commands')}
                    {...helpButtonProps}
                />
            )}
            <ChatInputHabbiconSelectorView />
        </div>,
        portalTarget
    );
};
