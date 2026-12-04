# Interface parts

A plugin draws its windows with the public interface parts. Import them from `volt-plugin-sdk`. They are thin covers over the parts that Volt uses itself, so a plugin window looks like a window of Volt and follows the theme of the player without extra work. Each one has a public part name (`data-volt-part`), so theme CSS can select it.

Every text you give to a part is plain text, never HTML. A part catches the errors of the handlers you give it, such as `onClick`, and counts them as errors of the plugin.

## Layout

| Part | Props | What it draws |
|---|---|---|
| `Window` | `title`, `width?`, `height?` | The frame of a Volt window with a title and a close button. Use it as the outer part of every window. Inside it, Volt gives `span`, `p`, `label` and `button` the text colour and font of the window, so put text with its own colour in a `div`. Theme CSS selects the window with `[data-volt-window="<window id>"]`. |
| `Flex` | `column?`, `gap?` (0 to 3), `center?`, `wrap?` | A row, or a column. |
| `Column` | `gap?`, `center?`, `wrap?` | A column. |
| `Grid` | `columns?`, `gap?` | A grid with columns of equal width. |
| `ScrollArea` | `height?`, `maxHeight?` | An area with the scroll bar of Volt. |
| `Tabs` | `tabs` (`id`, `label`, `count?`), `active`, `onChange` | Tabs. `count` shows a number on a tab. |
| `FormGroup` | `label?` | A group of fields with a label above them. |

## Text and controls

| Part | Props | What it draws |
|---|---|---|
| `Text` | `bold?`, `small?`, `center?`, `variant?` (`normal`, `gray`, `danger`, `success`) | Text. |
| `Button` | `onClick?`, `disabled?`, `variant?` (`primary`, `secondary`, `danger`) | A button. |
| `Input` | `value`, `onChange`, `placeholder?`, `maxLength?`, `type?`, `disabled?` | A text field. |
| `Checkbox` | `checked`, `onChange`, `label?`, `disabled?` | A check box. |
| `Dropdown` | `options` (`value`, `label`), `value`, `onChange`, `disabled?` | A drop-down list. |
| `Slider` | `value`, `onChange`, `min?`, `max?`, `step?`, `disabled?` | A slider. |
| `ProgressBar` | `value`, `max?`, `text?` | A progress bar. |
| `LoadingSpinner` | | A small loading sign. |
| `ThemePicker` | | The themes that the hotel offers and the pick of the player, as in the settings of Volt, and the switch "Dark mode" when the running theme has one. Nothing when there is nothing to pick. |

## Pictures

| Part | Props | What it draws |
|---|---|---|
| `AvatarImage` | `figure`, `gender?`, `direction?`, `headOnly?`, `scale?` | An avatar. |
| `FurniImage` | `typeId`, `kind?` (`floor`, `wall`), `direction?` | A furni, by the type id of the furni data. |
| `BadgeImage` | `code`, `isGroup?`, `grayscale?`, `scale?` | A badge or a group badge. |
| `PetImage` | `typeId`, `paletteId?`, `color?`, `direction?`, `headOnly?` | A pet. |
| `CurrencyIcon` | `type`, `big?` | The icon of a currency. -1 is credits. |

## Wired form parts

Only for an editor of a Wired box (see [Extension points](extension-points.md#wired-editors-voltwired)). They look like the parts of the Wired editors of the hotel.

| Part | Props |
|---|---|
| `WiredSection` | `title?` |
| `WiredNumberField` | `label`, `value`, `min`, `max`, `onChange` |
| `WiredCheckField` | `label`, `checked`, `onChange` |
| `WiredChoiceField` | `label`, `options`, `value` (the index), `onChange` |
| `WiredTeamField` | `label`, `value` (1 red, 2 green, 3 blue, 4 yellow), `onChange` |
| `WiredTextField` | `label`, `value`, `maxLength?`, `onChange` |

## Only for themes

| Part | Props | What it does |
|---|---|---|
| `Place` | `name`, `id?`, `className?`, `style?` | Marks where Volt draws the part for a named place, such as `toolbar.chat-field`. In a plugin window it is a plain element. |
| `VoltPart` | `id` and the props of that part | Draws a part of Volt, or the part that the theme put in its place. In a plugin window it draws nothing. |

## A sample

The rewards of the battle pass example, with pictures and names from the game data:

<!-- sample: examples/plugins/battlepass/src/RewardItem.tsx -->
```tsx
import { type ReactNode, type SyntheticEvent, useLayoutEffect, useRef, useState } from 'react';
import { BadgeImage } from 'volt-plugin-sdk';
import type { VoltPluginApi } from 'volt-plugin-sdk';
import { TickMark } from './Icons';
import { CURRENCY_TYPES, type Reward } from './pass';

interface Size {
    width: number;
    height: number;
}

const even = (size: number) => size + (size % 2);

/**
 * A box of even width and height around a picture, so a centred picture starts on a whole pixel and stays sharp. A picture
 * knows its size only after it is loaded, so the box follows it.
 */
const EvenBox = ({ children }: { children: ReactNode }) => {
    const box = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const element = box.current;
        const picture = element?.firstElementChild;

        if (!element || !(picture instanceof HTMLElement)) return;

        const fit = () => {
            element.style.width = `${even(picture.offsetWidth)}px`;
            element.style.height = `${even(picture.offsetHeight)}px`;
        };
        const observer = new ResizeObserver(fit);

        fit();
        observer.observe(picture);

        return () => observer.disconnect();
    }, []);

    return (
        <div className="battlepass-pixel-box" ref={box}>
            {children}
        </div>
    );
};

/** The largest size of a badge of the hotel. */
const BADGE = 40;
const LARGEST_FACTOR = 3;

/** How many times a pixel picture fits into the room. Pixel art stays sharp only at a whole factor. */
const wholeFactor = (picture: Size, room: Size | null) =>
    room ? Math.max(1, Math.min(LARGEST_FACTOR, Math.floor(room.width / picture.width), Math.floor(room.height / picture.height))) : 1;

/** The inner size of an element. It follows the element, so a card of another size gets a picture of another size. */
const useRoom = () => {
    const ref = useRef<HTMLDivElement>(null);
    const [room, setRoom] = useState<Size | null>(null);

    useLayoutEffect(() => {
        const element = ref.current;

        if (!element) return;

        const measure = () => setRoom((before) => (before?.width === element.clientWidth && before.height === element.clientHeight ? before : { width: element.clientWidth, height: element.clientHeight }));
        const observer = new ResizeObserver(measure);

        measure();
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return [ref, room] as const;
};

/**
 * How a name fits under its picture: `whole` in two lines, `smaller` in three lines of a smaller size, `cut` not even then.
 * A cut name keeps two lines with an ellipsis and shows in full over the card while the card is hovered, has the keyboard
 * focus or a finger rests on it.
 */
type LabelFit = 'whole' | 'smaller' | 'cut';
const LABEL_FITS: LabelFit[] = ['whole', 'smaller', 'cut'];

const useLabelFit = (text: string) => {
    const ref = useRef<HTMLDivElement>(null);
    const [fit, setFit] = useState<LabelFit>('whole');

    useLayoutEffect(() => {
        const element = ref.current;

        if (!element) return;

        let isGone = false;
        const measure = () => {
            if (isGone) return;

            const found = LABEL_FITS.find((step) => {
                element.dataset.fit = step;

                return step === 'cut' || element.scrollHeight <= element.clientHeight + 1;
            }) as LabelFit;

            setFit(found);
        };
        const observer = new ResizeObserver(measure);

        measure();
        observer.observe(element);
        document.fonts?.ready.then(measure);

        return () => {
            isGone = true;
            observer.disconnect();
        };
    }, [text]);

    return [ref, fit] as const;
};

/**
 * A picture of the game data. Without `room` it is drawn 1:1, with `room` at the largest whole factor that fits. The size
 * belongs to one address, so a new address starts fresh.
 */
export const PixelPicture = ({ src, room = null }: { src: string; room?: Size | null }) => {
    const [loaded, setLoaded] = useState<({ src: string } & Size) | null>(null);
    const size = loaded?.src === src ? loaded : null;
    const factor = size ? wholeFactor(size, room) : 1;
    const onLoad = (event: SyntheticEvent<HTMLImageElement>) => setLoaded({ src, width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight });

    if (!src) return null;

    return (
        <EvenBox>
            <img src={src} alt="" draggable={false} onLoad={onLoad} style={size ? { width: size.width * factor, height: size.height * factor } : { visibility: 'hidden' }} />
        </EvenBox>
    );
};

/** The name of a reward with its amount, from the game data of the hotel. */
export const rewardName = (volt: VoltPluginApi, reward: Reward) => {
    const currency = CURRENCY_TYPES[reward.kind];
    const amount = reward.amount.toLocaleString();

    if (currency !== undefined) return volt.text('battlepass.reward.currency', { amount, name: volt.gameData.currency(currency).name });
    if (reward.kind === 'Badge') return volt.gameData.badge(reward.badge).name || reward.badge;

    const name = volt.gameData.furni(reward.furniClientId, reward.wallFurni ? 'wall' : 'floor')?.name || volt.text('battlepass.reward.unknown_furni');

    return reward.amount > 1 ? volt.text('battlepass.reward.furni', { amount, name }) : name;
};

/**
 * The picture of a reward, as large as its card allows, and its amount or name. `small` is a reward that shares its card with
 * others. A claimed reward shows a tick on its picture.
 */
export const RewardItem = ({ volt, reward, small, claimed }: { volt: VoltPluginApi; reward: Reward; small?: boolean; claimed?: boolean }) => {
    const [pictureRef, room] = useRoom();
    const currency = CURRENCY_TYPES[reward.kind];
    const amount = reward.amount.toLocaleString();
    const name = rewardName(volt, reward);
    let picture;
    let label: string;
    let isAmount = currency !== undefined;

    if (currency !== undefined) {
        picture = <PixelPicture src={volt.gameData.currency(currency).iconUrl} room={room} />;
        label = amount;
    } else if (reward.kind === 'Badge') {
        picture = (
            <EvenBox>
                <BadgeImage code={reward.badge} scale={wholeFactor({ width: BADGE, height: BADGE }, room)} />
            </EvenBox>
        );
        label = volt.text('battlepass.reward.badge');
    } else {
        picture = <PixelPicture src={volt.gameData.furni(reward.furniClientId, reward.wallFurni ? 'wall' : 'floor')?.iconUrl ?? ''} room={room} />;
        label = name;
    }

    // Beside other rewards there is room for a number only, and a badge has none. The name is in the tooltip.
    if (small) {
        isAmount = reward.kind !== 'Badge';
        label = isAmount ? amount : '';
    }

    const [labelRef, fit] = useLabelFit(label);
    const [isHeld, setHeld] = useState(false);
    const release = () => setHeld(false);

    return (
        <div
            className="battlepass-reward"
            data-kind={reward.kind}
            data-small={small || undefined}
            data-held={isHeld || undefined}
            title={name}
            onPointerDown={(event) => setHeld(event.pointerType === 'touch')}
            onPointerUp={release}
            onPointerCancel={release}
            onPointerLeave={release}
        >
            <div className="battlepass-reward__picture" ref={pictureRef}>
                <div className="battlepass-reward__art">
                    {picture}
                    {claimed && (
                        <div className="battlepass-card__claimed">
                            <TickMark />
                        </div>
                    )}
                </div>
            </div>
            <div className="battlepass-reward__label" data-amount={isAmount || undefined} data-fit={fit} ref={labelRef}>
                {label}
            </div>
            {fit === 'cut' && (
                <div className="battlepass-reward__full" aria-hidden>
                    {label}
                </div>
            )}
        </div>
    );
};
```

## Your own CSS

The CSS of a plugin sits in the layer `volt-plugins`, above the CSS of Volt. So a plugin rule wins over a Volt rule, whatever the selector, and theme CSS wins over the plugin rule. Only a Volt rule with `!important` wins over a plugin rule with `!important`. Inside a window, Volt gives `span`, `p`, `label` and `button` the text colour and the font of the window. Put text that needs its own colour or size in a `div`. Draw pixel pictures of the game data at their own size, or 2 or 3 times as large with `image-rendering: pixelated`, never at an uneven factor. Put them in a box of even width and height, so that a centred picture starts on a whole pixel and stays sharp in every theme.

The CSS of a plugin is free. Write any colour, size, picture or animation, down to the pixel. To match the theme, read the values of the theme (see [The contract](contract.md)). To let a theme change a part of your own design, see [Theme values](#theme-values). A plugin can also draw its own art inside the frame of the theme. The battle pass keeps the window, the title and the buttons of the theme, and draws its tracks on a stage of its own.

### How a theme paints the battle pass

The CSS of the battle pass draws the standard look. A theme paints the pass in its own style with the values below, set on `:root` in a CSS file of the theme, for example `battlepass.css` in the theme folder, named in `styles` of `theme.json`. The layout stays the same in every theme. A value that the theme does not set keeps the standard look.

- In the values of cards, labels, the emblem and the gold mark, `currentColor` is the colour of the track. On a card that is not reached yet, it is the dimmed colour.
- A length needs a unit, also `0px`.

| Value | What it paints | Standard look |
| --- | --- | --- |
| `--battlepass-gold`, `--battlepass-free` | The colours of the two tracks. | Orange, a blue near the AIR teal |
| `--battlepass-stage` | The colour of the stage. The standard look takes its other colours from it. | A deep shade of the AIR teal blue |
| `--battlepass-progress` | The colour of the points bar, the tier line and the tick. | Green |
| `--battlepass-stage-fill` | The background of the stage and of the bar under the purse. | Teal blue with floor tiles |
| `--battlepass-header-fill` | The strip of the header. | A darker teal blue |
| `--battlepass-ink` | Edges and lines: the stage edge, the header line, cards, labels, the emblem, bars, tier points, arrows. | The near black of AIR outlines |
| `--battlepass-text`, `--battlepass-text-muted` | Text on the stage, and quiet text such as the end of the season. | White, light blue |
| `--battlepass-shine` | The light inner lines of cards, arrows and tier points. `transparent` turns them off. | White |
| `--battlepass-focus` | The focus ring of cards, arrows and the purse bar. | White |
| `--battlepass-font`, `--battlepass-text-case` | The font and the case (`uppercase`) of amounts, names, labels and the tier. | The font of the window |
| `--battlepass-outline` | The `text-shadow` of that text: an outline, a glow or `none`. | A dark outline |
| `--battlepass-amount-outline` | The `text-shadow` of the amounts on cards, so they can glow where the other text does not. | `--battlepass-outline` |
| `--battlepass-radius` | The corners of the stage and the cards. | 6 px or more |
| `--battlepass-round` | The corners of labels, the emblem, the gold mark, bars, tier points and arrows. `999px` makes pills. | Each part its own |
| `--battlepass-shadow` | The `box-shadow` of cards, labels, the emblem and the gold mark. | None |
| `--battlepass-card-fill` | The background of a card. | A gradient of the track colour |
| `--battlepass-card-edge` | The edge of a card and the line above its footer. | Near black, with a light bevel inside on the top and the left |
| `--battlepass-card-band` | The footer of a card. | A darker shade of the card colour |
| `--battlepass-card-text` | Text on cards, labels, the emblem and the gold mark. | White |
| `--battlepass-glow` | The light behind a reward picture and the shine that crosses a ready card. | White |
| `--battlepass-dim`, `--battlepass-dim-share` | The colour that a card that is not reached yet fades to, and how much of the track colour it keeps. | A dark tone of the track, `58%` |
| `--battlepass-claimed-opacity` | The opacity of the pictures of a claimed card. | `0.4` |
| `--battlepass-picture-filter` | A `filter` on the reward pictures, for example one that drops see-through edges on a dark fill. Never change the colours of the art with it. | None |
| `--battlepass-ready`, `--battlepass-ready-ring` | The frame of a card that is ready to claim, and its `box-shadow`. | White frame, a ring |
| `--battlepass-art` | `1` draws the ticket and the six-sided emblem of the standard look. `0` draws the plates below instead, gives bars and tier points an edge of 2 px and the cards an inner line on all sides. | `1` |
| `--battlepass-halo` | The strength of the light behind the gold label, from `0` to `1`. | `1`, and `0.5` with plates |
| `--battlepass-plate-fill`, `--battlepass-plate-edge` | The fill and the 1 px edge of the plates of the labels, the emblem and the gold mark. | Not drawn |
| `--battlepass-plate-cut` | Cuts the upper left and the lower right corner of a plate, for an angled shape. | No cut |
| `--battlepass-bar-fill` | The filled part of the points bar and the tier line, and a tier point that is reached. | Two tones of green |
| `--battlepass-bar-groove` | The empty part of the bars. | Very dark blue |
| `--battlepass-bar-divider` | The lines between the segments of a bar and at the end of the fill. `transparent` makes a smooth bar. | Dark blue |
| `--battlepass-bar-glow` | The `box-shadow` of the bars and of a tier point that is reached. | None |
| `--battlepass-chip` | The fill of a tier point that is not reached and of the arrows. | Blue |
| `--battlepass-tick` | The tick on each picture of a claimed card. | Light green |
| `--battlepass-sign-fill`, `--battlepass-sign-edge` | The fill and the edge of the padlock. A fill of the theme is also the edge of the tick. | Light gold, dark brown |

The themes of Volt show two styles. Liquid glass (`public/themes/liquid-glass/battlepass.css`) has a light stage, soft cards and pill labels. Cyberpunk (`public/themes/cyberpunk/battlepass.css`) has a dark stage with a grid, neon edges, angled labels and mono capitals.

## Theme values

A theme can change a part of your design when your CSS reads it through a value with a fallback. The fallback is your own design. The name starts with `--`, the plugin id and a hyphen. The Kudos sample draws its own badge colour this way:

<!-- sample: docs/plugins/samples/kudos/src/style.css -->
```css
.kudos-count {
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--kudos-badge, #2c617a);
    color: var(--kudos-count);
    font-weight: 700;
}
```

A theme sets `--kudos-badge` on `:root` in its own CSS and wins. A theme that does not set it shows your colour. `volt-plugin check` accepts every value that starts with the plugin id, and it never asks you to move a colour out of your CSS.

You can also list a value in `values` of `plugin.json`, with a standard value and a sentence on where it shows. This is optional. Volt then sets the standard value on the page root, and the staff status window lists it. The sample lists `--kudos-count`, so its standard value can read a value of the contract:

<!-- sample: docs/plugins/samples/kudos/plugin.json -->
```json
{
    "id": "kudos",
    "name": "Kudos",
    "version": "1.0.0",
    "authors": ["Your name"],
    "api": "1.3",
    "texts": { "en": "texts/en.json" },
    "values": {
        "--kudos-count": {
            "default": "var(--habbo-select)",
            "description": "The number of kudos the player received."
        }
    }
}
```

A theme sets a listed value in `values` of its `theme.json`, such as `"--kudos-count": "#ff8800"`, without CSS. It wins over the standard value.
