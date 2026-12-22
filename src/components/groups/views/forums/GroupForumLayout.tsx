import { CSSProperties, FC, ReactNode, useState } from 'react';
import { useTextWindowWidths } from '../../../../common/native-text/useTextWindowWidths';
import { FriendlyTime, LocalizeText, SendMessageComposer } from '../../../../api';
import settingsIcon from '../../../../assets/images/groups/native/pursearea_settings_icon.png';
import { GetExtendedProfileByNameMessageComposer, MessageData } from '@volt/renderer';
import { LayoutBadgeImageView, VoltCardHeaderView, VoltCardView } from '../../../../common';
import { SubpixelText } from '../../../../common/native-text/SubpixelText';
import { flatText, GroupText, GroupWindowTitle } from '../GroupNativeLayout';

export const FORUM_PAGE_SIZE = 20;

// The texts reach the client cut at their first quote ("<a href"); the v75 html fields drop the stray bracket and show "a href".
export const stripTags = (text: string) => text.replace(/<[^>]*>/g, '').replace(/</g, '');

// The surface of the forum windows and the dark teal header band (HabboFriendBarCom groupforum_*).
export const FORUM_SURFACE = 0xe9e9e1;
export const FORUM_HEADER = 0x0e3f52;

/** GroupForumView.getAsDaysHoursMinutes: FriendlyTime with the ".ago" texts and a threshold of 1, so a unit rolls over as soon as the next bigger one is exceeded ("90 seconds" is "2 minutes ago"). */
export const forumAge = (seconds: number): string => FriendlyTime.format(seconds, '.ago', 1);

// MessageListView.const_31: a line that starts with ">" (and the one space after it) is quoted text.
const QUOTE_LINE = /^>(?: ?|$)/;

/**
 * ComposeMessageView.addQuote, without the text that is already in the field: "<age> <author> wrote:", then every line of the message behind "> ",
 * a run of lines that are quotes themselves collapsed to one "[quote skipped]" line, and a blank line after it.
 */
export const forumQuote = (message: MessageData): string =>
{
    const lines = [LocalizeText('groupforum.compose.reply_template', ['CREATION_TIME', 'AUTHOR_NAME', 'creation_time', 'author_name'], [forumAge(message.creationTime), message.authorName, forumAge(message.creationTime), message.authorName])];
    let skipping = false;

    for (const line of message.messageText.split(/\r\n|\r|\n/))
    {
        if (QUOTE_LINE.test(line))
        {
            if (!skipping)
            {
                skipping = true;
                lines.push('> ' + LocalizeText('groupforum.compose.skipped_quote'));
            }
        }
        else
        {
            lines.push('> ' + line);
            skipping = false;
        }
    }

    return lines.join('\n') + '\n\n';
};

// MessageListView.LINE_PATTERN: *bold*, _italic_ or @name; a backslash in front turns the character after it into plain text.
const MESSAGE_MARKUP = /\\?(?:(?:\*([^*]+)\*)|(?:_([^_]+)_)|(?:@\S+))/;

export const escapeForumText = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r?\n/g, '<br>');

/** MessageListView.parseMessageChunk: one line of a message as html. Bold and italic keep the spaces AIR puts around them. */
const parseMessageChunk = (chunk: string): string =>
{
    let html = '';
    let rest = chunk;

    for (let match = MESSAGE_MARKUP.exec(rest); match; match = MESSAGE_MARKUP.exec(rest))
    {
        const { index } = match;
        const length = match[0].length;
        const first = rest.charAt(index);

        html += escapeForumText(rest.slice(0, index));

        if (first === '*' || first === '_')
        {
            const tag = first === '*' ? 'b' : 'i';

            html += ` <${tag}>${parseMessageChunk(rest.substr(index + 1, length - 2))}</${tag}> `;
            rest = rest.slice(index + length);
            continue;
        }

        if (first === '@' && (index === 0 || rest.charAt(index - 1) === ' '))
        {
            html += `<u>${escapeForumText(rest.substr(index + 1, length - 1))}</u>`;
            rest = rest.slice(index + length);
            continue;
        }

        if (first === '@') html += '@';

        html += escapeForumText(rest.charAt(index + 1));
        rest = rest.slice(index + 2);
    }

    return html + escapeForumText(rest);
};

export interface ForumTextBlock
{
    html: string;
    isQuote: boolean;
}

/** MessageListView.initMessageText: the lines (split by "\r") in runs of plain and quoted lines, each run drawn as its own text block. */
export const forumMessageBlocks = (text: string): ForumTextBlock[] =>
{
    const blocks: ForumTextBlock[] = [];
    let html = '';
    let isQuote = false;

    for (const line of text.split('\r'))
    {
        const quote = QUOTE_LINE.exec(line);

        if (!!quote !== isQuote)
        {
            blocks.push({ html, isQuote });
            html = '';
            isQuote = !!quote;
        }
        else if (html.length > 0) html += '<br>';

        html += parseMessageChunk(quote ? line.slice(quote[0].length) : line);
    }

    blocks.push({ html, isQuote });

    return blocks;
};

const USER_LINK = /<a href="event:friendbar\/user\/([^"]*)">(.*?)<\/a>/g;

interface ForumDetailsProps {
    html: string;
    background: number;
    x: number;
    y: number;
}

/** The details line of a forum or thread row: a size 10 html window whose user names link to event:friendbar/user/<name>, which asks for that user's profile. */
export const ForumDetails: FC<ForumDetailsProps> = ({ html, background, x, y }) =>
{
    const links: { name: string; before: string; text: string }[] = [];
    let plain = '';
    let last = 0;

    for (const match of html.matchAll(USER_LINK))
    {
        plain += stripTags(html.slice(last, match.index));
        links.push({ name: match[1], before: plain, text: match[2] });
        plain += match[2];
        last = match.index + match[0].length;
    }

    plain += stripTags(html.slice(last));

    const widths = useTextWindowWidths(links.flatMap(({ before, text }) => [before, before + text].map((text) => ({ text, textStyle: 'u_regular' as const, overrides: { size: 10 } }))));

    return (
        <>
            <GroupText background={background} overrides={{ size: 10 }} text={plain} x={x} y={y} />
            {widths && links.map(({ name }, index) => (
                <div
                    key={index}
                    className="volt-forum__user-link"
                    role="link"
                    style={{ left: x + widths[index * 2] - 2, top: y, width: widths[index * 2 + 1] - widths[index * 2] }}
                    onClick={() => SendMessageComposer(new GetExtendedProfileByNameMessageComposer(name))}
                />
            ))}
        </>
    );
};

/** Where a forum dialog opens: at the right edge of the forum window, but inside the screen. */
export const useBesideForum = (width: number) =>
{
    const [position] = useState(() =>
    {
        const bounds = document.querySelector('.volt-group-forum').getBoundingClientRect();

        return { x: Math.min(Math.round(bounds.right) + 1, window.innerWidth - width + 1), y: Math.round(bounds.top) };
    });

    return position;
};

interface ForumFrameProps {
    uniqueKey?: string;
    className: string;
    title: string;
    width: number;
    height: number;
    minWidth?: number;
    minHeight?: number;
    isResizable?: boolean;
    resizeAxis?: 'both' | 'vertical';
    initialPosition?: { x: number; y: number };
    /** A new value brings the window to the front. */
    activation?: unknown;
    onClose: () => void;
    onHelp?: () => void;
    children: ReactNode;
}

/** A group forum window: frame 3 with the help and close buttons, its client origin 6px right of and 25px below the frame corner. */
export const ForumFrame: FC<ForumFrameProps> = ({
    uniqueKey,
    className,
    title,
    width,
    height,
    minWidth = width,
    minHeight = height,
    isResizable = false,
    resizeAxis = 'both',
    initialPosition,
    activation,
    onClose,
    onHelp,
    children
}) => (
    <VoltCardView
        aria-label={title}
        className={`volt-forum ${className}`}
        frameStyle={3}
        initialPosition={initialPosition}
        activation={activation}
        isResizable={isResizable}
        resizeAxis={resizeAxis}
        role="dialog"
        style={{ '--forum-width': width + 'px', '--forum-height': height + 'px', '--forum-min-width': minWidth + 'px', '--forum-min-height': minHeight + 'px' } as CSSProperties}
        uniqueKey={uniqueKey}
    >
        <VoltCardHeaderView headerText="" onCloseClick={onClose}>
            {onHelp && <button aria-label={LocalizeText('help.button.tooltip')} className="volt-forum__help" type="button" onClick={onHelp} onMouseDown={(event) => event.stopPropagation()} />}
        </VoltCardHeaderView>
        <GroupWindowTitle title={title} width={width} />
        <div className="volt-forum__client">{children}</div>
    </VoltCardView>
);

interface ForumHeaderProps {
    title: string;
    description: string;
    /** Group forums show the group badge; the forum lists show a 44x43 list icon instead. */
    badge?: string;
    icon?: string;
    descriptionWidth?: number;
    canChangeSettings?: boolean;
    onSettings?: () => void;
    onClick?: () => void;
}

/** top_part: 550x80 band, a 80x80 black icon cell, the headline, the description and the optional Settings pill. */
export const ForumHeader: FC<ForumHeaderProps> = ({ title, description, badge, icon, descriptionWidth = 456, canChangeSettings = false, onSettings, onClick }) => (
    <div className="volt-forum__header">
        <div className="volt-forum__header-click" onClick={onClick} />
        <div className="volt-forum__header-icon">
            {badge !== undefined && (
                <div className="volt-forum__header-badge">
                    <LayoutBadgeImageView badgeCode={badge} isGroup={true} />
                </div>
            )}
            {icon && <img alt="" draggable={false} src={icon} style={{ left: 18, top: 18 }} />}
        </div>
        <GroupText background={FORUM_HEADER} height={30} overrides={{ size: 24, color: 0xffffff }} text={title} textStyle="u_headline_big" width={460} x={90} y={10} />
        <GroupText background={FORUM_HEADER} height={40} overrides={flatText(12, { color: 0xffffff })} text={description} width={descriptionWidth} wrap x={90} y={40} />
        {canChangeSettings && (
            <button className="volt-forum__settings" type="button" onClick={onSettings}>
                <img alt="" draggable={false} src={settingsIcon} />
                {/* u_bold at size 11 with bold off and thickness 15. */}
                <GroupText background={0x000000} className="is-static" overrides={{ size: 11, bold: false, color: 0xffffff, thickness: 15 }} text={LocalizeText('groupforum.view.settings.header')} textStyle="u_bold" x={17} y={1} />
            </button>
        )}
    </div>
);

interface ForumShortcutsProps {
    unreadCount?: number;
    onOpenList: (listMode: string) => void;
}

/** shortcuts: the white "Quick Links:" strip; the three links are html anchors in the texts, rendered here as their link text. */
export const ForumShortcuts: FC<ForumShortcutsProps> = ({ unreadCount = 0, onOpenList }) =>
{
    const strip = (key: string) => stripTags(LocalizeText(key));
    const mine = unreadCount > 0 ? stripTags(LocalizeText('groupforum.view.shortcuts.my.unread', ['UNREAD_COUNT'], [String(unreadCount)])) : strip('groupforum.view.shortcuts.my');

    const header = LocalizeText('groupforum.view.shortcuts.header');
    const active = strip('groupforum.view.shortcuts.active');
    const popular = strip('groupforum.view.shortcuts.popular');
    const widths = useTextWindowWidths([header, mine, active, popular].map((text, index) => ({
        text,
        textStyle: 'u_regular',
        overrides: { size: 11, bold: index === 0 }
    })));

    return (
        <div className="volt-forum__shortcuts" style={{ gridTemplateColumns: widths?.map((width) => `${width}px`).join(' ') }}>
            <GroupText background={0xffffff} className="is-static" overrides={{ size: 11, bold: true }} text={header} x={0} y={0} />
            <ForumShortcutLink text={mine} onClick={() => onOpenList('my')} />
            <ForumShortcutLink text={active} onClick={() => onOpenList('active')} />
            <ForumShortcutLink text={popular} onClick={() => onOpenList('popular')} />
        </div>
    );
};

const ForumShortcutLink: FC<{ text: string; onClick: () => void }> = ({ text, onClick }) => (
    <button className="volt-forum__shortcut" type="button" onClick={onClick}>
        <GroupText background={0xffffff} className="is-static" overrides={{ size: 11, color: 0x1b79ab, underline: true }} text={text} x={0} y={0} />
    </button>
);

interface ForumButtonProps {
    label: string;
    /** Distance from the left edge of the footer, or from its right edge when `right` is given. */
    x?: number;
    right?: number;
    y?: number;
    width: number;
    height?: number;
    tint?: 'grey' | 'blue';
    disabled?: boolean;
    onClick: () => void;
}

/** container_button: shiny thick skin tinted 0xdddddd (grey) or 0x0a9bc5 (blue). */
export const ForumButton: FC<ForumButtonProps> = ({ label, x, right, y = 0, width, height = 30, tint = 'grey', disabled = false, onClick }) => (
    <button className={`volt-forum__button is-${tint}`} disabled={disabled} style={{ left: right === undefined ? x : undefined, right, top: y, width, height }} type="button" onClick={onClick}>
        <GroupText
            blend={tint === 'blue' ? 'screen' : 'multiply'}
            className="is-static"
            overrides={tint === 'blue' ? { color: 0xffffff } : undefined}
            text={label}
            textStyle="u_bold"
            x={0}
            y={0}
        />
    </button>
);

interface ForumPagerProps {
    pageIndex: number;
    pageCount: number;
    onPage: (pageIndex: number) => void;
}

/**
 * The 165x30 pager: first / previous, "n / total", next / last. GroupForumView.initCommonControls: the caption is
 * "<page + 1> / <pages>" with pages = ceil(total / 20), so an empty list reads "1 / 0"; << and < work from the
 * second page on, > and >> up to the one before the last.
 */
export const ForumPager: FC<ForumPagerProps> = ({ pageIndex, pageCount, onPage }) =>
{
    const canGoBack = pageIndex > 0;
    const canGoForward = pageIndex < (pageCount - 1);
    const buttons: [string, number, number, boolean][] = [
        ['<<', 0, 0, !canGoBack],
        ['<', 30, pageIndex - 1, !canGoBack],
        ['>', 110, pageIndex + 1, !canGoForward],
        ['>>', 140, pageCount - 1, !canGoForward]
    ];

    return (
        <div className="volt-forum__pager">
            {buttons.map(([label, x, target, isDisabled]) => (
                <button key={label} className="volt-forum__button is-plain" disabled={isDisabled} style={{ left: x, top: 0, width: 25, height: 30 }} type="button" onClick={() => onPage(target)}>
                    <GroupText blend="multiply" className="is-static" text={label} textStyle="u_bold" x={0} y={0} />
                </button>
            ))}
            {/* page_info: an auto size "center" text window, which AIR draws in sub-pixel mode. */}
            <SubpixelText
                align="field"
                background={FORUM_SURFACE}
                color={0x949491}
                style={{ position: 'absolute', left: 58, top: 5 }}
                text={`${pageIndex + 1} / ${pageCount}`}
                textStyle="u_regular"
                width={50}
            />
        </div>
    );
};
