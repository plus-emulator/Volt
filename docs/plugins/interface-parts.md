# Interface parts

A plugin draws its windows with the public interface parts. Import them from `volt-plugin-sdk`. They are thin covers over the parts that Volt uses itself, so a plugin window looks like a window of Volt and follows the theme of the player without extra work. Each one has a public part name (`data-volt-part`), so theme CSS can select it.

Every text you give to a part is plain text, never HTML. A part catches the errors of the handlers you give it, such as `onClick`, and counts them as errors of the plugin.

## Layout

| Part | Props | What it draws |
|---|---|---|
| `Window` | `title`, `width?`, `height?` | The frame of a Volt window with a title and a close button. Use it as the outer part of every window. |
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
| `ThemePicker` | | The themes that the hotel offers and the pick of the player, as in the settings of Volt. Nothing when the hotel offers no choice. |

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
import { type SyntheticEvent, useState } from 'react';
import { BadgeImage } from 'volt-plugin-sdk';
import type { VoltPluginApi } from 'volt-plugin-sdk';
import { CURRENCY_TYPES, type Reward } from './pass';

/** A box of even width and height, so a centred picture starts on a whole pixel and stays sharp. */
const even = (size: number) => size + (size % 2);

/** A picture of the game data, drawn 1:1 in a box of even size. The size belongs to one address, so a new address starts fresh. */
export const PixelPicture = ({ src }: { src: string }) => {
    const [loaded, setLoaded] = useState<{ src: string; width: number; height: number } | null>(null);
    const size = loaded?.src === src ? loaded : null;
    const onLoad = (event: SyntheticEvent<HTMLImageElement>) => setLoaded({ src, width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight });

    if (!src) return null;

    return (
        <div className="battlepass-pixel-box" style={size ? { width: even(size.width), height: even(size.height) } : undefined}>
            <img src={src} alt="" draggable={false} onLoad={onLoad} />
        </div>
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

/** The picture of a reward and its amount or name. `small` is a reward that shares its card with others. */
export const RewardItem = ({ volt, reward, small }: { volt: VoltPluginApi; reward: Reward; small?: boolean }) => {
    const currency = CURRENCY_TYPES[reward.kind];
    const amount = reward.amount.toLocaleString();
    const name = rewardName(volt, reward);
    let picture;
    let label: string;

    if (currency !== undefined) {
        picture = <PixelPicture src={volt.gameData.currency(currency).iconUrl} />;
        label = amount;
    } else if (reward.kind === 'Badge') {
        picture = <BadgeImage code={reward.badge} />;
        label = volt.text('battlepass.reward.badge');
    } else {
        picture = <PixelPicture src={volt.gameData.furni(reward.furniClientId, reward.wallFurni ? 'wall' : 'floor')?.iconUrl ?? ''} />;
        label = name;
    }

    // Beside other rewards there is room for a number only, and a badge has none. The name is in the tooltip.
    if (small) label = reward.kind === 'Badge' ? '' : amount;

    return (
        <div className="battlepass-reward" data-kind={reward.kind} data-small={small || undefined} title={name}>
            <div className="battlepass-reward__picture">
                <div className="battlepass-reward__plate">{picture}</div>
            </div>
            <div className="battlepass-reward__label">{label}</div>
        </div>
    );
};
```

## Your own CSS

The CSS of a plugin sits in a layer under the CSS of Volt, so a rule of Volt wins over a rule of the plugin, whatever the selector. Inside a window, Volt gives `span`, `p`, `label` and `button` the text colour and the font of the window. Put text that needs its own colour or size in a `div`. Draw pixel pictures of the game data 1:1, at their own size, in a box of even width and height, so that a centred picture starts on a whole pixel and stays sharp in every theme.

Take colours from the values of the theme (see [The contract](contract.md)), so the window changes with the theme. The battle pass uses `--habbo-panel` for its cards, `--volt-card-text` and `--habbo-text-muted` for text, `--catalog-standard-border` for edges and `--habbo-select` for the selection. It has two colours of its own, with a fallback, so a theme can set them: `var(--battlepass-gold, #e0a100)` and `var(--battlepass-free, var(--habbo-blue))`.
