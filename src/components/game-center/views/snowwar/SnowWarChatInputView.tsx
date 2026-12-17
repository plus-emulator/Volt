import { FC, KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from 'react';
import { FaCommentDots, FaPaperPlane } from 'react-icons/fa';
import { CreateLinkEvent, GetConfigurationValue, IsTouchLayout, LocalizeText, localizeWithFallback, useVoltLayout } from '../../../../api';
import { useChatHelpButton } from '../../../../hooks';

const CHAT_INPUT_WIDTH = 471;
const CHAT_INPUT_HEIGHT = 38;

const useDesktopSize = () =>
{
    const [ size, setSize ] = useState({ width: window.innerWidth, height: window.innerHeight });

    useEffect(() =>
    {
        const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });

        window.addEventListener('resize', onResize);

        return () => window.removeEventListener('resize', onResize);
    }, []);

    return size;
};

interface SnowWarChatInputViewProps
{
    onSend: (message: string) => void;
}

/**
 * The room chat input of a game session (AIR RoomDesktop keeps RWE_CHAT_INPUT_WIDGET for game sessions).
 * RoomSession.sendChatMessage sends Game2GameChat there, no chat style menu is built, and with the toolbar
 * hidden RoomChatInputView.updatePosition centres the bubble at desktop height - 104.
 */
export const SnowWarChatInputView: FC<SnowWarChatInputViewProps> = ({ onSend }) =>
{
    const desktop = useDesktopSize();
    const touch = IsTouchLayout(useVoltLayout());
    const [ open, setOpen ] = useState(false);
    const [ value, setValue ] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const maxLength = GetConfigurationValue<number>('chat.input.maxlength', 100);
    const { isHelpButtonVisible, hoverRegionProps, helpButtonProps } = useChatHelpButton();

    // Like the room chat input, typing anywhere in the arena goes to the chat.
    useEffect(() =>
    {
        if(touch)
        {
            if(open) inputRef.current?.focus();

            return;
        }

        const onKeyDown = (event: KeyboardEvent) =>
        {
            const input = inputRef.current;
            const active = document.activeElement;

            if(!input || active === input || event.ctrlKey || event.metaKey || event.altKey) return;
            if(active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) return;
            if(event.key.length !== 1 && event.key !== 'Enter') return;

            input.focus();
        };

        document.body.addEventListener('keydown', onKeyDown);

        return () => document.body.removeEventListener('keydown', onKeyDown);
    }, [ touch, open ]);

    const send = () =>
    {
        const message = value.trim();

        if(!message.length) return;

        onSend(message.slice(0, maxLength));
        setValue('');
        setOpen(false);
    };

    const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) =>
    {
        if(event.nativeEvent.isComposing) return;
        if(event.key === 'Escape') setOpen(false);
        if(event.key === 'Enter' || event.key === 'NumpadEnter') send();
    };

    if(touch)
    {
        const placeholder = LocalizeText('widgets.chatinput.default');

        return open ? (
            <div className="snowwar-touch-input">
                <input
                    ref={inputRef}
                    type="text"
                    enterKeyHint="send"
                    maxLength={maxLength}
                    value={value}
                    placeholder={placeholder}
                    onChange={event => setValue(event.target.value)}
                    onKeyDown={onKeyDown}
                    onBlur={() => setOpen(false)}
                />
                <button className="snowwar-touch-control" type="button" aria-label={localizeWithFallback('snowwar.touch.send', 'Send')} onPointerDown={event => event.preventDefault()} onClick={send}>
                    <FaPaperPlane />
                </button>
            </div>
        ) : (
            <button type="button" className="snowwar-touch-control snowwar-chat-open" aria-label={placeholder} onClick={() => setOpen(true)}>
                <FaCommentDots />
            </button>
        );
    }

    return (
        <div
            className="snowwar-hud-window snowwar-chat-input"
            data-air-name="bubblecont"
            style={{ left: Math.trunc((desktop.width / 2) - (CHAT_INPUT_WIDTH / 2)), top: desktop.height - 104, width: CHAT_INPUT_WIDTH, height: CHAT_INPUT_HEIGHT }}
        >
            <div className="volt-chat-input-container swf-chat-input relative flex w-full items-center justify-start overflow-visible">
                {/* "styles" keeps its default look; a game session never builds the ChatStyleSelector. */}
                <div aria-hidden="true" className="swf-chat-style-trigger flex items-center select-none">
                    <span className="swf-chat-style-arrow shrink-0" />
                    <div className="swf-chat-style-icon" />
                </div>
                <div className="flex-1 items-center input-sizer swf-chat-input-sizer" data-value={value} {...hoverRegionProps}>
                    <input
                        ref={inputRef}
                        className="swf-chat-input-field w-full border-none bg-transparent"
                        maxLength={maxLength}
                        placeholder={LocalizeText('widgets.chatinput.default')}
                        type="text"
                        value={value}
                        onChange={event => setValue(event.target.value)}
                        onKeyDown={onKeyDown}
                    />
                </div>
                {isHelpButtonVisible && (
                    <button
                        aria-label={LocalizeText('chat.input.help')}
                        className="swf-chat-help-button"
                        type="button"
                        onClick={() => CreateLinkEvent('habbopages/chat/commands')}
                        {...helpButtonProps}
                    />
                )}
            </div>
        </div>
    );
};
